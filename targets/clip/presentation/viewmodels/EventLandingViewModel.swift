import Foundation
import Combine

@MainActor
final class EventLandingViewModel: ObservableObject {
  @Published var guestName: String = ""
  @Published var isLoading: Bool = false
  @Published var errorMessage: String?

  private let repository: any ClipEventRepository
  var session: ClipSessionViewModel?

  var isFormValid: Bool {
    guestName.trimmingCharacters(in: .whitespaces).count >= ClipStrings.nameMinCharacters
  }

  var isEventLoading: Bool {
    session?.isLoading ?? false
  }

  var currentEvent: ClipEvent? {
    session?.event
  }

  var eventLoadingError: String? {
    session?.errorMessage
  }

  var currentInvitationCode: String? {
    session?.invitationCode
  }

  init(repository: any ClipEventRepository = ClipEventRepositoryImpl()) {
    self.repository = repository
  }

  func resetForm() {
    guestName = ""
    errorMessage = nil
  }

  func join() async {
    guard isFormValid else { return }
    let trimmed = guestName.trimmingCharacters(in: .whitespacesAndNewlines)
    guard trimmed.count >= ClipStrings.nameMinCharacters else {
      errorMessage = ClipStrings.nameRequired
      return
    }
    errorMessage = nil
    isLoading = true
    defer { isLoading = false }

    guard let session, let event = session.event, let invitationCode = session.invitationCode else {
      errorMessage = ClipStrings.joinError
      return
    }

    do {
      let result = try await repository.start(
        name: trimmed,
        invitationCode: invitationCode,
        event: event
      )
      session.completeJoin(event: result.event, guestSession: result.session)
    } catch let error as ClipAPIError {
      errorMessage = Self.joinMessage(for: error)
    } catch {
      errorMessage = ClipStrings.joinError
    }
  }

  private static func joinMessage(for error: ClipAPIError) -> String {
    switch error {
    case .nameRequired:
      return ClipStrings.nameRequired
    case .notFound:
      return ClipStrings.eventNotFound
    case .requestFailed(_, let message):
      return message?.nilIfEmpty ?? ClipStrings.joinError
    default:
      return ClipStrings.joinError
    }
  }
}
