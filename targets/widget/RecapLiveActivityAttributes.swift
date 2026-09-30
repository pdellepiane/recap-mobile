import ActivityKit
import Foundation

/// Keep in sync with `modules/recap-live-activity/ios/RecapLiveActivityAttributes.swift`
/// and `targets/clip/data/RecapLiveActivityAttributes.swift`.
struct RecapLiveActivityAttributes: ActivityAttributes {
  struct ContentState: Codable, Hashable {
    var eventTitle: String
    var guestCount: Int
    var photoCount: Int
    var appName: String
    var body: String
    var uploadTitle: String
    var guestsLabel: String
    var photosLabel: String
    var cameraURL: String
    var eventURL: String

    enum CodingKeys: String, CodingKey {
      case eventTitle
      case guestCount
      case photoCount
      case appName
      case body
      case uploadTitle
      case guestsLabel
      case photosLabel
      case cameraURL
      case eventURL
    }

    init(
      eventTitle: String,
      guestCount: Int,
      photoCount: Int,
      appName: String,
      body: String,
      uploadTitle: String,
      guestsLabel: String,
      photosLabel: String,
      cameraURL: String = "",
      eventURL: String = ""
    ) {
      self.eventTitle = eventTitle
      self.guestCount = guestCount
      self.photoCount = photoCount
      self.appName = appName
      self.body = body
      self.uploadTitle = uploadTitle
      self.guestsLabel = guestsLabel
      self.photosLabel = photosLabel
      self.cameraURL = cameraURL
      self.eventURL = eventURL
    }

    init(from decoder: Decoder) throws {
      let container = try decoder.container(keyedBy: CodingKeys.self)
      eventTitle = try container.decode(String.self, forKey: .eventTitle)
      guestCount = try container.decode(Int.self, forKey: .guestCount)
      photoCount = try container.decode(Int.self, forKey: .photoCount)
      appName = try container.decode(String.self, forKey: .appName)
      body = try container.decode(String.self, forKey: .body)
      uploadTitle = try container.decode(String.self, forKey: .uploadTitle)
      guestsLabel = try container.decode(String.self, forKey: .guestsLabel)
      photosLabel = try container.decode(String.self, forKey: .photosLabel)
      cameraURL = try container.decodeIfPresent(String.self, forKey: .cameraURL) ?? ""
      eventURL = try container.decodeIfPresent(String.self, forKey: .eventURL) ?? ""
    }
  }

  var eventId: String
}

enum RecapLiveActivityURL {
  static let scheme = "recap"

  static func event(id: String, eventURL: String = "") -> URL {
    if let url = resolvedHTTPS(eventURL) {
      return url
    }
    return URL(string: "\(scheme)://event/\(id)")!
  }

  /// Dual-open camera URL: App Clip HTTPS when present, otherwise `recap://event/:id/camera`.
  static func camera(eventId: String, title: String, cameraURL: String = "") -> URL {
    if let url = resolvedHTTPS(cameraURL) {
      return url
    }
    var components = URLComponents()
    components.scheme = scheme
    components.host = "event"
    components.path = "/\(eventId)/camera"
    let trimmedTitle = title.trimmingCharacters(in: .whitespacesAndNewlines)
    if !trimmedTitle.isEmpty {
      components.queryItems = [URLQueryItem(name: "title", value: trimmedTitle)]
    }
    return components.url ?? URL(string: "\(scheme)://event/\(eventId)/camera")!
  }

  private static func resolvedHTTPS(_ raw: String) -> URL? {
    let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
    guard !trimmed.isEmpty, let url = URL(string: trimmed) else {
      return nil
    }
    return url
  }
}
