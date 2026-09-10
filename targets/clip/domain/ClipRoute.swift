import Foundation

enum ClipRoute: Hashable {
  case event(String)
  case detail(String)
  case camera(String)
  case download(String)

  var eventId: String {
    switch self {
    case .event(let id), .detail(let id), .camera(let id), .download(let id):
      return id
    }
  }

  var analyticsPath: String {
    switch self {
    case .event:
      return "/clip/event"
    case .detail:
      return "/clip/event-detail"
    case .camera:
      return "/clip/camera"
    case .download:
      return "/clip/download"
    }
  }

  var analyticsSegments: [String] {
    switch self {
    case .event:
      return ["clip", "event"]
    case .detail:
      return ["clip", "event-detail"]
    case .camera:
      return ["clip", "camera"]
    case .download:
      return ["clip", "download"]
    }
  }
}
