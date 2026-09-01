import Foundation

struct ClipMediaPage: Sendable {
  let items: [ClipPhoto]
  let hasMore: Bool
  let currentPage: Int
}

protocol ClipEventRepository: Sendable {
  func fetchEvent(invitationCode: String) async throws -> ClipEvent
  func start(name: String, invitationCode: String, event: ClipEvent) async throws -> ClipStartResult
  func fetchEventDetail(eventId: String, invitationCode: String) async throws -> ClipEvent
  func fetchEventMedia(eventId: String, page: Int) async throws -> ClipMediaPage
  func fetchAllEventMedia(eventId: String) async throws -> [ClipPhoto]
  func fetchEventMediaById(eventId: String, mediaId: String) async throws -> ClipPhoto?
  func postEventMediaLike(eventId: String, mediaId: String) async throws -> ClipMediaLikeResult
  func uploadEventMedia(eventId: String, jpegData: Data, fileName: String, guestName: String)
    async throws -> ClipPhoto
  func fetchEventChallenges(eventId: String) async throws -> [ClipChallenge]
}

struct ClipStartResult: Sendable {
  let session: ClipGuestSession
  let event: ClipEvent
}
