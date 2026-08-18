import Foundation
import Combine

enum ClipRoute: Hashable {
  case waiting
  case event(String)
  case camera(String)
  case gallery(String)
}

@MainActor
final class ClipSessionController: ObservableObject {
  @Published var route: ClipRoute = .waiting
  @Published var event: ClipEvent?
  @Published var guestSession: ClipGuestSession?
  @Published var isLoading = false
  @Published var errorMessage: String?
  @Published var toastMessage: String?

  private var handledEventId: String?

  func bootstrapFromLaunch() async {
    // Simulator / Xcode inject `_XCAppClipURL` as env or as a process argument.
    if let envURL = ProcessInfo.processInfo.environment["_XCAppClipURL"],
       let id = ClipURLParser.eventId(from: envURL)
    {
      await openEvent(id: id)
      return
    }
    for arg in ProcessInfo.processInfo.arguments {
      let prefix = "_XCAppClipURL="
      if arg.hasPrefix(prefix),
         let id = ClipURLParser.eventId(from: String(arg.dropFirst(prefix.count)))
      {
        await openEvent(id: id)
        return
      }
    }
  }

  func handleInvocationURL(_ url: URL) {
    guard let id = ClipURLParser.eventId(from: url) else { return }
    Task { await openEvent(id: id) }
  }

  func openEvent(id: String) async {
    if handledEventId == id, event?.id == id { return }
    handledEventId = id
    isLoading = true
    errorMessage = nil
    defer { isLoading = false }

    do {
      guard let loaded = try await ClipGuestAPI.shared.getEvent(id: id) else {
        errorMessage = ClipStrings.eventNotFound
        route = .event(id)
        event = nil
        return
      }
      event = loaded
      guestSession = ClipKeychainStore.loadSession(eventId: id)

      if loaded.isFinished {
        route = .event(id)
      } else if guestSession != nil {
        route = .camera(id)
      } else {
        route = .event(id)
      }
    } catch {
      errorMessage = ClipStrings.loadError
      route = .event(id)
    }
  }

  func join(name: String) async {
    guard let event else { return }
    let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
    guard trimmed.count >= 2 else {
      errorMessage = ClipStrings.nameRequired
      return
    }
    isLoading = true
    errorMessage = nil
    defer { isLoading = false }
    do {
      let session = try await ClipGuestAPI.shared.join(eventId: event.id, name: trimmed)
      guestSession = session
      route = .camera(event.id)
    } catch let error as ClipAPIError {
      switch error {
      case .nameRequired: errorMessage = ClipStrings.nameRequired
      case .notFound: errorMessage = ClipStrings.eventNotFound
      case .unauthorized: errorMessage = ClipStrings.joinError
      }
    } catch {
      errorMessage = ClipStrings.joinError
    }
  }

  func goToGallery() {
    guard let event else { return }
    route = .gallery(event.id)
  }

  func goToEvent() {
    guard let event else {
      route = .waiting
      return
    }
    route = .event(event.id)
  }

  func showToast(_ message: String) {
    toastMessage = message
    Task {
      try? await Task.sleep(nanoseconds: 2_000_000_000)
      if toastMessage == message { toastMessage = nil }
    }
  }
}
