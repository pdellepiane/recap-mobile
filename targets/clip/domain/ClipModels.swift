import Foundation

struct ClipEvent: Hashable, Identifiable {
  let id: String
  let numericId: Int
  let title: String
  let coverImageUrl: String?
  let datetime: String
  let city: String
  let location: String
  let invitationCode: String
}

struct ClipGuestSession: Codable, Hashable {
  let eventId: String
  /// JWT from `POST /api/clip/start`.
  let token: String
  let tokenType: String
  let name: String
  let invitationCode: String

  enum CodingKeys: String, CodingKey {
    case eventId, token, guestToken, tokenType, name, invitationCode
  }

  init(
    eventId: String,
    token: String,
    tokenType: String,
    name: String,
    invitationCode: String
  ) {
    self.eventId = eventId
    self.token = token
    self.tokenType = tokenType
    self.name = name
    self.invitationCode = invitationCode
  }

  init(from decoder: Decoder) throws {
    let container = try decoder.container(keyedBy: CodingKeys.self)
    eventId = try container.decode(String.self, forKey: .eventId)
    token =
      try container.decodeIfPresent(String.self, forKey: .token)
      ?? container.decode(String.self, forKey: .guestToken)
    tokenType = try container.decodeIfPresent(String.self, forKey: .tokenType) ?? "Bearer"
    name = try container.decode(String.self, forKey: .name)
    invitationCode = try container.decodeIfPresent(String.self, forKey: .invitationCode) ?? ""
  }

  func encode(to encoder: Encoder) throws {
    var container = encoder.container(keyedBy: CodingKeys.self)
    try container.encode(eventId, forKey: .eventId)
    try container.encode(token, forKey: .token)
    try container.encode(tokenType, forKey: .tokenType)
    try container.encode(name, forKey: .name)
    try container.encode(invitationCode, forKey: .invitationCode)
  }
}

struct ClipPhoto: Codable, Hashable, Identifiable {
  let id: String
  let eventId: String
  let guestId: String
  let guestName: String
  let imageUrl: String
  let approved: Bool
  let createdAt: String
  var likes: Int
  var likedByMe: Bool
  var authorAvatarUrl: String?
  var aspectRatio: Double

  var authorShort: String { guestName }

  var authorInitial: String {
    let trimmed = guestName.trimmingCharacters(in: .whitespacesAndNewlines)
    guard let first = trimmed.first else { return "?" }
    return String(first).uppercased()
  }
}

struct ClipMediaLikeResult: Hashable {
  let liked: Bool
  let likesCount: Int
}

enum ClipChallengeKind: String, Codable, Hashable {
  case quiz
  case photo
}

struct ClipChallenge: Codable, Hashable, Identifiable {
  let id: String
  let kind: ClipChallengeKind
  let question: String
  let responsesCount: Int
}

extension ISO8601DateFormatter {
  static let clip: ISO8601DateFormatter = {
    let formatter = ISO8601DateFormatter()
    formatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
    return formatter
  }()
}
