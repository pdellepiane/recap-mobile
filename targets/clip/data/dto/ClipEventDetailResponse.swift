import Foundation

/// Response for GET `/api/events/:id`.
struct ClipEventDetailResponse: Decodable {
  let data: ClipEventData?
  let status: Bool
}
