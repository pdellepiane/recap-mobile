import Foundation
import Combine

@MainActor
final class EventDetailViewModel: ObservableObject {
  enum Tab: Hashable {
    case album
    case challenges
  }

  @Published var activeTab: Tab = .album
  @Published var photos: [ClipPhoto] = []
  @Published var challenges: [ClipChallenge] = []
  @Published var isLoading = false
  @Published var photosLoaded = false

  private let repository: any ClipEventRepository
  private var loadedEventId: String?

  init(repository: any ClipEventRepository = ClipEventRepositoryImpl()) {
    self.repository = repository
  }

  func load(event: ClipEvent) async -> ClipEvent? {
    loadedEventId = event.id
    isLoading = true
    defer { isLoading = false }

    async let detailTask = repository.fetchEventDetail(
      eventId: event.id,
      invitationCode: event.invitationCode
    )
    async let photosTask = repository.fetchAllEventMedia(eventId: event.id)
    async let challengesTask = repository.fetchEventChallenges(eventId: event.id)

    let updated = try? await detailTask
    photos = (try? await photosTask) ?? []
    challenges = (try? await challengesTask) ?? []
    photosLoaded = true
    return updated.map { merge($0, onto: event) }
  }

  func hasPhoto(authoredBy guestName: String?) -> Bool {
    let name = guestName?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
    guard !name.isEmpty else { return false }
    return photos.contains {
      $0.guestName.trimmingCharacters(in: .whitespacesAndNewlines)
        .caseInsensitiveCompare(name) == .orderedSame
    }
  }

  private func merge(_ detailed: ClipEvent, onto current: ClipEvent) -> ClipEvent {
    ClipEvent(
      id: detailed.id,
      numericId: detailed.numericId,
      title: detailed.title.isEmpty ? current.title : detailed.title,
      coverImageUrl: detailed.coverImageUrl ?? current.coverImageUrl,
      datetime: detailed.datetime.isEmpty ? current.datetime : detailed.datetime,
      city: detailed.city.isEmpty ? current.city : detailed.city,
      location: detailed.location.isEmpty ? current.location : detailed.location,
      invitationCode: detailed.invitationCode.isEmpty ? current.invitationCode : detailed.invitationCode
    )
  }
}
