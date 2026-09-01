import Foundation

struct ClipEventMediaGuest: Decodable {
  let id: Int?
  let name: String?
}

/// Row from GET `/api/events/:id/media`.
struct ClipEventMediaItem: Decodable {
  let id: Int
  let type: String
  let path: String
  let eventId: Int?
  let guestId: Int?
  let guest: ClipEventMediaGuest?
  let likesCount: Int
  let likedByMe: Bool
  let createdAt: String

  enum CodingKeys: String, CodingKey {
    case id, type, path, guest
    case eventId = "event_id"
    case guestId = "guest_id"
    case likesCount = "likes_count"
    case likedByMe = "liked_by_me"
    case createdAt = "created_at"
  }

  init(from decoder: Decoder) throws {
    let container = try decoder.container(keyedBy: CodingKeys.self)
    guard let id = ClipDecoding.int(container, .id) else {
      throw DecodingError.dataCorruptedError(forKey: .id, in: container, debugDescription: "Invalid media id")
    }
    self.id = id
    type = try container.decodeIfPresent(String.self, forKey: .type) ?? ""
    path = try container.decodeIfPresent(String.self, forKey: .path) ?? ""
    eventId = ClipDecoding.int(container, .eventId)
    guestId = ClipDecoding.int(container, .guestId)
    guest = try container.decodeIfPresent(ClipEventMediaGuest.self, forKey: .guest)
    likesCount = max(0, ClipDecoding.int(container, .likesCount) ?? 0)
    likedByMe = ClipDecoding.bool(container, .likedByMe)
    createdAt = try container.decodeIfPresent(String.self, forKey: .createdAt) ?? ""
  }
}

struct ClipEventMediaListPayload: Decodable {
  let items: [ClipEventMediaItem]
  let hasMore: Bool
  let currentPage: Int

  enum CodingKeys: String, CodingKey {
    case items
    case hasMore = "has_more"
    case currentPage = "current_page"
  }

  init(from decoder: Decoder) throws {
    let container = try decoder.container(keyedBy: CodingKeys.self)
    items = try container.decodeIfPresent([ClipEventMediaItem].self, forKey: .items) ?? []
    hasMore = ClipDecoding.bool(container, .hasMore)
    currentPage = max(1, ClipDecoding.int(container, .currentPage) ?? 1)
  }
}

struct ClipEventMediaListResponse: Decodable {
  let data: ClipEventMediaListPayload?
  let status: Bool
}

struct ClipEventMediaLikeData: Decodable {
  let liked: Bool
  let likesCount: Int

  enum CodingKeys: String, CodingKey {
    case liked
    case likesCount = "likes_count"
  }

  init(from decoder: Decoder) throws {
    let container = try decoder.container(keyedBy: CodingKeys.self)
    liked = ClipDecoding.bool(container, .liked)
    likesCount = max(0, ClipDecoding.int(container, .likesCount) ?? 0)
  }
}

struct ClipEventMediaLikeResponse: Decodable {
  let data: ClipEventMediaLikeData?
  let status: Bool
}

struct ClipEventMediaPostData: Decodable {
  let id: Int?
  let path: String?
  let type: String?
  let eventId: Int?

  enum CodingKeys: String, CodingKey {
    case id, path, type
    case eventId = "event_id"
  }

  init(from decoder: Decoder) throws {
    let container = try decoder.container(keyedBy: CodingKeys.self)
    id = ClipDecoding.int(container, .id)
    path = try container.decodeIfPresent(String.self, forKey: .path)
    type = try container.decodeIfPresent(String.self, forKey: .type)
    eventId = ClipDecoding.int(container, .eventId)
  }
}

struct ClipEventMediaPostResponse: Decodable {
  let data: ClipEventMediaPostData?
  let status: Bool
}
