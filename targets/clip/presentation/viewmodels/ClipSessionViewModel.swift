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

  private let repository: any ClipEventRepository
  private var handledInvitationCode: String?

  init(repository: any ClipEventRepository = ClipEventRepositoryImpl()) {
    self.repository = repository
  }

  func handleInvocationURL(_ url: URL) {
    guard let code = ClipURLParser.invitationCode(from: url) else {
      event = nil
      errorMessage = ClipStrings.eventNotFound
      return
    }
    Task { await loadEvent(code: code) }
  }

  private func loadEvent(code: String) async {
    let upperCode = code.uppercased()
    if handledInvitationCode == upperCode, event != nil { return }
    handledInvitationCode = upperCode
    invitationCode = upperCode
    isLoading = true
    errorMessage = nil
    defer { isLoading = false }

    do {
      let loaded = try await repository.fetchEvent(invitationCode: upperCode)
      event = loaded
      guestSession = ClipKeychainStore.loadSession(eventId: loaded.id)
      if let guestSession {
        await ClipHTTPClient.shared.setCredentials(
          token: guestSession.token,
          tokenType: guestSession.tokenType
        )
        route = .detail(loaded.id)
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
    route = .camera(event.id)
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
    route = .event(event?.id ?? route.eventId)
  }

  func goToCamera() {
    guard let event else { return }
    route = .camera(event.id)
  }

  func goToDownload() {
    route = .download(event?.id ?? route.eventId)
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
