import Foundation
import Combine
import UIKit

@MainActor
final class ClipSessionViewModel: ObservableObject {
  @Published var route: ClipRoute = .event("")
  @Published var event: ClipEvent?
  @Published var invitationCode: String?
  @Published var guestSession: ClipGuestSession?
  @Published var isLoading = false
  @Published var errorMessage: String?
  @Published var mediaRevision = 0
  @Published private(set) var hasUploadedPhoto = false

  private let repository: any ClipEventRepository
  private var handledInvitationCode: String?
  private var pendingOpenCamera = false

  init(repository: any ClipEventRepository = ClipEventRepositoryImpl()) {
    self.repository = repository
  }

  func handleInvocationURL(_ url: URL) {
    pendingOpenCamera = ClipURLParser.invocation(from: url).openCamera || pendingOpenCamera

    var resolved = url
    #if DEBUG
    if ClipURLParser.invitationCode(from: url) == nil,
       let debugURL = URL(string: "https://apprecap.onelink.me/P3tf/invite?code=GHYTFZ")
    {
      resolved = debugURL
    }
    #endif

    let invocation = ClipURLParser.invocation(from: resolved)
    pendingOpenCamera = invocation.openCamera || pendingOpenCamera

    if let code = invocation.invitationCode {
      Task { await loadEvent(code: code) }
      return
    }
    // Experience URL is often `https://apprecap.onelink.me/P3tf` with no query.
    // AppsFlyer UDL may still deliver `code` a moment later.
    isLoading = true
    errorMessage = nil
    Task {
      try? await Task.sleep(nanoseconds: 2_000_000_000)
      if invitationCode == nil, event == nil {
        isLoading = false
        errorMessage = ClipStrings.eventNotFound
      }
    }
  }

  func handleResolvedInvitationCode(_ code: String) {
    Task { await loadEvent(code: code) }
  }

  private func loadEvent(code: String) async {
    let upperCode = code.uppercased()
    if handledInvitationCode == upperCode, let loaded = event {
      if guestSession != nil {
        route = shouldOpenCamera(for: loaded) ? .camera(loaded.id) : route
        ClipLiveActivity.sync(event: loaded)
      }
      pendingOpenCamera = false
      return
    }
    handledInvitationCode = upperCode
    invitationCode = upperCode
    isLoading = true
    errorMessage = nil
    defer { isLoading = false }

    do {
      let loaded = try await repository.fetchEvent(invitationCode: upperCode)
      event = loaded
      guestSession = ClipKeychainStore.loadSession(eventId: loaded.id)
      ClipKeychainStore.logStoredSessions("load eventId=\(loaded.id)")
      refreshUploadedPhotoFlag()
      syncAnalyticsActor()
      if let guestSession {
        await ClipHTTPClient.shared.setCredentials(
          token: guestSession.token,
          tokenType: guestSession.tokenType
        )
        route = shouldOpenCamera(for: loaded) ? .camera(loaded.id) : .detail(loaded.id)
        pendingOpenCamera = false
        ClipLiveActivity.sync(event: loaded)
      } else {
        route = .event(loaded.id)
      }
    } catch let error as ClipAPIError {
      event = nil
      errorMessage = Self.loadMessage(for: error)
      route = .event(upperCode)
    } catch {
      event = nil
      errorMessage = ClipStrings.loadError
      route = .event(upperCode)
    }
  }

  func completeJoin(event: ClipEvent, guestSession: ClipGuestSession) {
    self.event = event
    self.guestSession = guestSession
    ClipKeychainStore.saveSession(guestSession)
    refreshUploadedPhotoFlag()
    syncAnalyticsActor()
    route = .camera(event.id)
    pendingOpenCamera = false
    ClipLiveActivity.sync(event: event)
  }

  func goToEvent() {
    guard let event else { return }
    route = guestSession != nil ? .detail(event.id) : .event(event.id)
  }

  func goToDetail() {
    route = .detail(event?.id ?? route.eventId)
  }

  func goToLanding() {
    route = .event(event?.id ?? route.eventId)
  }

  func logout() {
    guard let eventId = event?.id else { return }
    ClipKeychainStore.deleteSession(eventId: eventId)
    guestSession = nil
    hasUploadedPhoto = false
    syncAnalyticsActor()
    ClipLiveActivity.end(eventId: eventId)
    route = .event(event?.id ?? route.eventId)
  }

  func goToCamera() {
    guard let event else { return }
    route = .camera(event.id)
  }

  func markPhotoUploaded() {
    hasUploadedPhoto = true
    guard let eventId = event?.id ?? guestSession?.eventId,
          let name = guestSession?.name.trimmingCharacters(in: .whitespacesAndNewlines),
          !name.isEmpty
    else { return }
    UserDefaults.standard.set(true, forKey: Self.uploadedPhotoKey(eventId: eventId, guestName: name))
  }

  private func refreshUploadedPhotoFlag() {
    hasUploadedPhoto = Self.storedHasUploadedPhoto(
      eventId: event?.id ?? guestSession?.eventId,
      guestName: guestSession?.name
    )
  }

  private static func storedHasUploadedPhoto(eventId: String?, guestName: String?) -> Bool {
    guard let eventId, !eventId.isEmpty,
          let name = guestName?.trimmingCharacters(in: .whitespacesAndNewlines),
          !name.isEmpty
    else { return false }
    return UserDefaults.standard.bool(forKey: uploadedPhotoKey(eventId: eventId, guestName: name))
  }

  private static func uploadedPhotoKey(eventId: String, guestName: String) -> String {
    "recap.clip.hasUploadedPhoto.\(eventId).\(guestName.lowercased())"
  }

  func goToDownload() {
    route = .download(event?.id ?? route.eventId)
  }

  private func shouldOpenCamera(for event: ClipEvent) -> Bool {
    pendingOpenCamera && ClipEventDisplay.isLive(event.datetime)
  }

  private func syncAnalyticsActor() {
    ClipMixpanelClient.shared.setActor(
      userId: guestSession.map { "clip:\($0.eventId):\($0.name)" },
      role: guestSession == nil ? "clip_guest" : "clip_member",
      authenticated: guestSession != nil
    )
  }

  private static func loadMessage(for error: ClipAPIError) -> String {
    switch error {
    case .notFound, .missingInvitationCode:
      return ClipStrings.eventNotFound
    case .requestFailed(_, let message):
      return message?.nilIfEmpty ?? ClipStrings.loadError
    default:
      return ClipStrings.loadError
    }
  }

}
