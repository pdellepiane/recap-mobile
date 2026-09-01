import Foundation

/// Response for GET `/api/clip/event/{invitationCode}`.
struct ClipEventResponse: Decodable {
  let data: ClipEventData?
  let status: Bool
}
