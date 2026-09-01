import Foundation

/// Response for POST `/api/clip/start`.
struct ClipStartResponse: Decodable {
  let data: ClipStartResponseData?
  let status: Bool
}

struct ClipStartResponseData: Decodable {
  let token: String
  let tokenType: String
  let event: ClipEventData?

  enum CodingKeys: String, CodingKey {
    case token
    case tokenType = "token_type"
    case event
  }

  init(from decoder: Decoder) throws {
    let container = try decoder.container(keyedBy: CodingKeys.self)
    token = try container.decode(String.self, forKey: .token)
    tokenType = try container.decodeIfPresent(String.self, forKey: .tokenType) ?? "Bearer"
    if let single = try? container.decode(ClipEventData.self, forKey: .event) {
      event = single
    } else if let list = try? container.decode([ClipEventData?].self, forKey: .event) {
      event = list.compactMap { $0 }.first
    } else {
      event = nil
    }
  }
}
