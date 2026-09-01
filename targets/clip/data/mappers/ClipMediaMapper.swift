import Foundation

enum ClipMediaMapper {
  static func mapPage(_ payload: ClipEventMediaListPayload, eventId: String) -> ClipMediaPage {
    ClipMediaPage(
      items: mapPhotos(payload.items, eventId: eventId),
      hasMore: payload.hasMore,
      currentPage: payload.currentPage
    )
  }

  static func mapPhotos(_ items: [ClipEventMediaItem], eventId: String) -> [ClipPhoto] {
    items
      .filter { $0.type.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() == "photo" }
      .filter { !$0.path.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
      .sorted(by: newestFirst)
      .compactMap { mapPhoto($0, eventId: eventId) }
  }

  static func mapPhoto(_ item: ClipEventMediaItem, eventId: String) -> ClipPhoto? {
    guard let imageUrl = ClipAPIConfig.resolveAssetURL(item.path) else { return nil }
    let name = item.guest?.name?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
    return ClipPhoto(
      id: String(item.id),
      eventId: eventId,
      guestId: item.guestId.map(String.init) ?? "",
      guestName: name.isEmpty ? ClipStrings.photoLabel : name,
      imageUrl: imageUrl,
      approved: true,
      createdAt: item.createdAt,
      likes: item.likesCount,
      likedByMe: item.likedByMe,
      authorAvatarUrl: nil,
      aspectRatio: 1
    )
  }

  static func mapUpload(
    _ data: ClipEventMediaPostData,
    eventId: String,
    guestName: String
  ) -> ClipPhoto? {
    guard let id = data.id else { return nil }
    return ClipPhoto(
      id: String(id),
      eventId: eventId,
      guestId: "",
      guestName: guestName,
      imageUrl: ClipAPIConfig.resolveAssetURL(data.path) ?? "",
      approved: true,
      createdAt: ISO8601DateFormatter.clip.string(from: Date()),
      likes: 0,
      likedByMe: false,
      authorAvatarUrl: nil,
      aspectRatio: 1
    )
  }

  static func mapLike(_ data: ClipEventMediaLikeData) -> ClipMediaLikeResult {
    ClipMediaLikeResult(liked: data.liked, likesCount: data.likesCount)
  }

  private static func newestFirst(_ a: ClipEventMediaItem, _ b: ClipEventMediaItem) -> Bool {
    parseDate(a.createdAt) > parseDate(b.createdAt)
  }

  private static func parseDate(_ raw: String) -> TimeInterval {
    if let date = ISO8601DateFormatter.clip.date(from: raw) {
      return date.timeIntervalSince1970
    }
    let iso = ISO8601DateFormatter()
    iso.formatOptions = [.withInternetDateTime]
    if let date = iso.date(from: raw) {
      return date.timeIntervalSince1970
    }
    return 0
  }
}
