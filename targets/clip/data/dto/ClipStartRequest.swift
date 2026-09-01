import Foundation

/// Request body for POST `/api/clip/start`.
struct ClipStartRequest: Encodable {
  let name: String
  let invitationCode: String
  let eventId: Int

  enum CodingKeys: String, CodingKey {
    case name
    case invitationCode = "invitation_code"
    case eventId = "event_id"
  }
}
