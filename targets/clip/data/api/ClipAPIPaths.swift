import Foundation

enum ClipAPIPaths {
  // MARK: - Clip (unauthenticated)

  /// GET /api/clip/event/:invitationCode
  static func event(invitationCode: String) -> String {
    "api/clip/event/\(encode(invitationCode))"
  }

  /// POST /api/clip/start
  static let start = "api/clip/start"

  // MARK: - Recap event APIs (Bearer from clip start token)

  /// GET /api/events/:id — `EventRepository.fetchRemoteEventDetail`
  static func detail(eventId: String) -> String {
    "api/events/\(encode(eventId))"
  }

  /// GET /api/events/:id/media — `EventRepository.fetchEventMedia` (and `fetchEventMediaById` via pages).
  /// POST /api/events/:id/media — `EventRepository.uploadEventMedia` (multipart).
  static func media(eventId: String, page: Int? = nil) -> String {
    let path = "api/events/\(encode(eventId))/media"
    guard let page, page > 0 else { return path }
    return "\(path)?page=\(page)"
  }

  /// POST /api/events/:id/media/:mediaId/likes — `EventRepository.postEventMediaLike`
  static func mediaLike(eventId: String, mediaId: String) -> String {
    "api/events/\(encode(eventId))/media/\(encode(mediaId))/likes"
  }

  /// GET /api/events/:id/challenges — `EventRepository.fetchEventChallenges`
  static func challenges(eventId: String) -> String {
    "api/events/\(encode(eventId))/challenges"
  }

  private static func encode(_ value: String) -> String {
    value.addingPercentEncoding(withAllowedCharacters: .urlPathAllowed) ?? value
  }
}
