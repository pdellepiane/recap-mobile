import Foundation

/// Row from GET `/api/events/:id/challenges`.
struct ClipEventChallengeItem: Decodable {
  let id: Int
  let type: String
  let title: String
  let question: String
  let isActive: Bool
  let position: Int
  let responsesCount: Int?
  let answersCount: Int?

  enum CodingKeys: String, CodingKey {
    case id, type, title, question
    case isActive = "is_active"
    case position
    case responsesCount = "responses_count"
    case answersCount = "answers_count"
  }

  init(from decoder: Decoder) throws {
    let container = try decoder.container(keyedBy: CodingKeys.self)
    guard let id = ClipDecoding.int(container, .id) else {
      throw DecodingError.dataCorruptedError(forKey: .id, in: container, debugDescription: "Invalid challenge id")
    }
    self.id = id
    type = try container.decodeIfPresent(String.self, forKey: .type) ?? ""
    title = try container.decodeIfPresent(String.self, forKey: .title) ?? ""
    question = try container.decodeIfPresent(String.self, forKey: .question) ?? ""
    isActive = ClipDecoding.bool(container, .isActive, default: true)
    position = max(0, ClipDecoding.int(container, .position) ?? 0)
    responsesCount = ClipDecoding.int(container, .responsesCount)
    answersCount = ClipDecoding.int(container, .answersCount)
  }
}

struct ClipEventChallengesListResponse: Decodable {
  let data: [ClipEventChallengeItem]?
  let status: Bool
}
