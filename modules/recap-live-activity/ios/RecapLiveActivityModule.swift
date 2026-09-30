import ActivityKit
import ExpoModulesCore
import Foundation

struct RecapLiveActivityJSPayload: Record {
  @Field var eventId: String = ""
  @Field var eventTitle: String = ""
  @Field var guestCount: Int = 0
  @Field var photoCount: Int = 0
  @Field var appName: String = "Recap"
  @Field var body: String = ""
  @Field var uploadTitle: String = ""
  @Field var guestsLabel: String = ""
  @Field var photosLabel: String = ""
  @Field var cameraURL: String = ""
  @Field var eventURL: String = ""
  @Field var staleDateMs: Double = 0
}

public class RecapLiveActivityModule: Module {
  public func definition() -> ModuleDefinition {
    Name("RecapLiveActivity")

    Function("areActivitiesEnabled") { () -> Bool in
      RecapLiveActivityController.areEnabled
    }

    AsyncFunction("start") { (payload: RecapLiveActivityJSPayload) -> Bool in
      try await RecapLiveActivityController.start(payload)
    }

    AsyncFunction("update") { (payload: RecapLiveActivityJSPayload) -> Bool in
      await RecapLiveActivityController.update(payload)
    }

    AsyncFunction("end") { (eventId: String?) in
      await RecapLiveActivityController.end(eventId: eventId)
    }

    AsyncFunction("endExpired") { () -> Int in
      await RecapLiveActivityController.endExpired()
    }
  }
}

enum RecapLiveActivityController {
  private static var endTasks: [String: Task<Void, Never>] = [:]

  static var areEnabled: Bool {
    if #available(iOS 16.2, *) {
      return ActivityAuthorizationInfo().areActivitiesEnabled
    }
    return false
  }

  static func start(_ payload: RecapLiveActivityJSPayload) async throws -> Bool {
    guard #available(iOS 16.2, *) else { return false }
    return try await startAvailable(payload)
  }

  static func update(_ payload: RecapLiveActivityJSPayload) async -> Bool {
    guard #available(iOS 16.2, *) else { return false }
    return await updateAvailable(payload)
  }

  static func end(eventId: String?) async {
    guard #available(iOS 16.2, *) else { return }
    await endAvailable(eventId: eventId)
  }

  static func endExpired() async -> Int {
    guard #available(iOS 16.2, *) else { return 0 }
    return await endExpiredAvailable()
  }

  @available(iOS 16.2, *)
  private static func startAvailable(_ payload: RecapLiveActivityJSPayload) async throws -> Bool {
    guard areEnabled else { return false }
    let eventId = payload.eventId.trimmingCharacters(in: .whitespacesAndNewlines)
    guard !eventId.isEmpty else { return false }

    let stale = staleDate(from: payload)
    if let stale, stale <= Date() {
      await endAvailable(eventId: eventId)
      return false
    }

    let content = ActivityContent(state: contentState(from: payload), staleDate: stale)
    if let existing = activity(for: eventId) {
      await existing.update(content)
      await endOthers(except: eventId)
      scheduleEnd(eventId: eventId, at: stale)
      return true
    }

    await endOthers(except: eventId)
    let attributes = RecapLiveActivityAttributes(eventId: eventId)
    _ = try Activity.request(attributes: attributes, content: content, pushType: nil)
    scheduleEnd(eventId: eventId, at: stale)
    return true
  }

  @available(iOS 16.2, *)
  private static func updateAvailable(_ payload: RecapLiveActivityJSPayload) async -> Bool {
    let eventId = payload.eventId.trimmingCharacters(in: .whitespacesAndNewlines)
    let stale = staleDate(from: payload)
    if let stale, stale <= Date() {
      await endAvailable(eventId: eventId)
      return false
    }
    guard let existing = activity(for: eventId) else { return false }
    await existing.update(ActivityContent(state: contentState(from: payload), staleDate: stale))
    scheduleEnd(eventId: eventId, at: stale)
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
  private static func contentState(from payload: RecapLiveActivityJSPayload) -> RecapLiveActivityAttributes.ContentState {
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

  private static func staleDate(from payload: RecapLiveActivityJSPayload) -> Date? {
    guard payload.staleDateMs > 0 else { return nil }
    return Date(timeIntervalSince1970: payload.staleDateMs / 1000)
  }
}
