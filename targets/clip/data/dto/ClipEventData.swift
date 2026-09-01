import Foundation

/// Event resource from GET `/api/clip/event/{invitationCode}` (`data`).
struct ClipEventData: Decodable {
  let id: Int
  let name: String
  let cover: String?
  let datetime: String
  let city: String
  let location: String
  let invitationCode: String?

  enum CodingKeys: String, CodingKey {
    case id, name, cover, datetime, city, location
    case invitationCode = "invitation_code"
  }

  init(from decoder: Decoder) throws {
    let container = try decoder.container(keyedBy: CodingKeys.self)
    if let intId = try? container.decode(Int.self, forKey: .id) {
      id = intId
    } else if let stringId = try? container.decode(String.self, forKey: .id),
      let parsed = Int(stringId)
    {
      id = parsed
    } else {
      throw DecodingError.dataCorruptedError(
        forKey: .id,
        in: container,
        debugDescription: "Invalid event id"
      )
    }
    name = try container.decodeIfPresent(String.self, forKey: .name) ?? ""
    cover = try container.decodeIfPresent(String.self, forKey: .cover)
    datetime = try container.decodeIfPresent(String.self, forKey: .datetime) ?? ""
    city = try container.decodeIfPresent(String.self, forKey: .city) ?? ""
    location = try container.decodeIfPresent(String.self, forKey: .location) ?? ""
    invitationCode = try container.decodeIfPresent(String.self, forKey: .invitationCode)
  }
}
