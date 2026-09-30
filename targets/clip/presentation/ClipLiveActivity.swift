import ActivityKit
import Foundation

/// Starts Recap Live Activities from the App Clip (QR, Recap not installed).
/// The lock-screen / Dynamic Island UI lives in RecapWidget; ActivityKit matches
/// `RecapLiveActivityAttributes` across Clip, Recap, and the widget extension.
enum ClipLiveActivity {
  private static var startedEventId: String?

  static func sync(event: ClipEvent, photoCount: Int = 0, guestCount: Int = 0) {
    guard #available(iOS 16.4, *) else { return }
    Task {
      if ClipEventDisplay.isLive(event.datetime) {
        let started = (try? await ClipLiveActivityController.start(payload(event: event, photoCount: photoCount, guestCount: guestCount))) ?? false
        if started {
          let isStart = startedEventId != event.id
          startedEventId = event.id
          ClipMixpanelClient.shared.trackEvent(
            isStart ? ClipAnalyticsEvents.liveActivityStarted : ClipAnalyticsEvents.liveActivityUpdated,
            what: isStart ? "live_activity_started" : "live_activity_updated",
            why: "event_live_lock_screen",
            extras: [
              "eventId": event.id,
              "guestCount": guestCount,
              "photoCount": photoCount,
            ]
          )
        }
      } else {
        if startedEventId == event.id {
          startedEventId = nil
        }
        await ClipLiveActivityController.end(eventId: event.id)
      }
    }
  }

  static func end(eventId: String? = nil) {
    guard #available(iOS 16.4, *) else { return }
    if let eventId, startedEventId == eventId {
      startedEventId = nil
    }
    if eventId == nil {
      startedEventId = nil
    }
    Task { await ClipLiveActivityController.end(eventId: eventId) }
  }

  static func endExpired() {
    guard #available(iOS 16.4, *) else { return }
    Task { _ = await ClipLiveActivityController.endExpired() }
  }

  @available(iOS 16.2, *)
  private static func payload(event: ClipEvent, photoCount: Int, guestCount: Int) -> ClipLiveActivityPayload {
    let guests = max(0, guestCount)
    let photos = max(0, photoCount)
    return ClipLiveActivityPayload(
      eventId: event.id,
      eventTitle: event.title.trimmingCharacters(in: .whitespacesAndNewlines),
      guestCount: guests,
      photoCount: photos,
      appName: ClipStrings.liveActivityAppName,
      body: ClipStrings.liveActivityBody,
      uploadTitle: ClipStrings.liveActivityUploadPhoto,
      guestsLabel: guests == 1
        ? ClipStrings.liveActivityGuestsOne(guests)
        : ClipStrings.liveActivityGuests(guests),
      photosLabel: photos == 1
        ? ClipStrings.liveActivityPhotosOne(photos)
        : ClipStrings.liveActivityPhotos(photos),
      cameraURL: RecapClipInvocationURL.camera(event: event),
      eventURL: RecapClipInvocationURL.event(eventId: event.id),
      staleDate: ClipEventDisplay.liveEndDate(event.datetime)
    )
  }
}

enum RecapClipInvocationURL {
  static var host: String {
    (Bundle.main.object(forInfoDictionaryKey: "RecapClipInvocationHost") as? String)?
      .trimmingCharacters(in: .whitespacesAndNewlines)
      .nilIfEmpty
      ?? "clip.recap.sinenvolturas.com"
  }

  static func event(eventId: String) -> String {
    "https://\(host)/e/\(eventId)"
  }

  /// HTTPS App Clip invocation so camera taps work when Recap is not installed.
  static func camera(event: ClipEvent) -> String {
    var components = URLComponents()
    components.scheme = "https"
    components.host = host
    components.path = "/e/\(event.id)/camera"
    var items: [URLQueryItem] = []
    let code = event.invitationCode.trimmingCharacters(in: .whitespacesAndNewlines)
    if !code.isEmpty {
      items.append(URLQueryItem(name: "code", value: code))
    }
    let title = event.title.trimmingCharacters(in: .whitespacesAndNewlines)
    if !title.isEmpty {
      items.append(URLQueryItem(name: "title", value: title))
    }
    components.queryItems = items.isEmpty ? nil : items
    return components.url?.absoluteString ?? "\(Self.event(eventId: event.id))/camera"
  }
}

struct ClipLiveActivityPayload {
  var eventId: String
  var eventTitle: String
  var guestCount: Int
  var photoCount: Int
  var appName: String
  var body: String
  var uploadTitle: String
  var guestsLabel: String
  var photosLabel: String
  var cameraURL: String
  var eventURL: String
  var staleDate: Date?
}

enum ClipLiveActivityController {
  private static var endTasks: [String: Task<Void, Never>] = [:]

  static func start(_ payload: ClipLiveActivityPayload) async throws -> Bool {
    guard #available(iOS 16.4, *) else { return false }
    return try await startAvailable(payload)
  }

  static func end(eventId: String?) async {
    guard #available(iOS 16.4, *) else { return }
    await endAvailable(eventId: eventId)
  }

  static func endExpired() async -> Int {
    guard #available(iOS 16.4, *) else { return 0 }
    return await endExpiredAvailable()
  }

  @available(iOS 16.2, *)
  private static func startAvailable(_ payload: ClipLiveActivityPayload) async throws -> Bool {
    guard ActivityAuthorizationInfo().areActivitiesEnabled else { return false }
    let eventId = payload.eventId.trimmingCharacters(in: .whitespacesAndNewlines)
    guard !eventId.isEmpty else { return false }

    if let stale = payload.staleDate, stale <= Date() {
      await endAvailable(eventId: eventId)
      return false
    }

    let content = ActivityContent(state: contentState(from: payload), staleDate: payload.staleDate)
    if let existing = activity(for: eventId) {
      await existing.update(content)
      await endOthers(except: eventId)
      scheduleEnd(eventId: eventId, at: payload.staleDate)
      return true
    }

    await endOthers(except: eventId)
    let attributes = RecapLiveActivityAttributes(eventId: eventId)
    _ = try Activity.request(attributes: attributes, content: content, pushType: nil)
    scheduleEnd(eventId: eventId, at: payload.staleDate)
    return true
  }

  @available(iOS 16.2, *)
  private static func endAvailable(eventId: String?) async {
    let trimmed = eventId?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
    let activities = Activity<RecapLiveActivityAttributes>.activities.filter { activity in
      trimmed.isEmpty || activity.attributes.eventId == trimmed
    }
    for activity in activities {
      cancelScheduledEnd(eventId: activity.attributes.eventId)
      await activity.end(nil, dismissalPolicy: .immediate)
    }
    if trimmed.isEmpty {
      endTasks.values.forEach { $0.cancel() }
      endTasks.removeAll()
    }
  }

  @available(iOS 16.2, *)
  private static func endExpiredAvailable() async -> Int {
    var ended = 0
    let now = Date()
    for activity in Activity<RecapLiveActivityAttributes>.activities {
      let stale = activity.content.staleDate
      if stale == nil || stale! <= now {
        cancelScheduledEnd(eventId: activity.attributes.eventId)
        await activity.end(nil, dismissalPolicy: .immediate)
        ended += 1
      }
    }
    return ended
  }

  @available(iOS 16.2, *)
  private static func activity(for eventId: String) -> Activity<RecapLiveActivityAttributes>? {
    Activity<RecapLiveActivityAttributes>.activities.first { $0.attributes.eventId == eventId }
  }

  @available(iOS 16.2, *)
  private static func endOthers(except eventId: String) async {
    for activity in Activity<RecapLiveActivityAttributes>.activities where activity.attributes.eventId != eventId {
      cancelScheduledEnd(eventId: activity.attributes.eventId)
      await activity.end(nil, dismissalPolicy: .immediate)
    }
  }

  @available(iOS 16.2, *)
  private static func scheduleEnd(eventId: String, at date: Date?) {
    cancelScheduledEnd(eventId: eventId)
    guard let date else { return }
    let delay = date.timeIntervalSinceNow
    endTasks[eventId] = Task {
      if delay > 0 {
        let nanoseconds = UInt64(delay * 1_000_000_000)
        try? await Task.sleep(nanoseconds: nanoseconds)
      }
      if Task.isCancelled { return }
      await endAvailable(eventId: eventId)
    }
  }

  private static func cancelScheduledEnd(eventId: String) {
    endTasks[eventId]?.cancel()
    endTasks.removeValue(forKey: eventId)
  }

  @available(iOS 16.2, *)
  private static func contentState(from payload: ClipLiveActivityPayload) -> RecapLiveActivityAttributes.ContentState {
    RecapLiveActivityAttributes.ContentState(
      eventTitle: payload.eventTitle,
      guestCount: payload.guestCount,
      photoCount: payload.photoCount,
      appName: payload.appName,
      body: payload.body,
      uploadTitle: payload.uploadTitle,
      guestsLabel: payload.guestsLabel,
      photosLabel: payload.photosLabel,
      cameraURL: payload.cameraURL,
      eventURL: payload.eventURL
    )
  }
}
