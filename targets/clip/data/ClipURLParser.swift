import Foundation

enum ClipURLParser {
  static let defaultHost =
    ProcessInfo.processInfo.environment["EXPO_PUBLIC_APP_CLIP_INVOCATION_HOST"]?
    .trimmingCharacters(in: .whitespacesAndNewlines)
    .nilIfEmpty
    ?? "clip.recap.sinenvolturas.com"

  /// Port of `parseClipEventIdFromUrl` — supports `/e/{id}` and `/clip/e/{id}`.
  static func eventId(from url: URL?) -> String? {
    guard let url else { return nil }
    let parts = url.path.split(separator: "/").map(String.init)
    guard let eIndex = parts.firstIndex(of: "e"), eIndex + 1 < parts.count else {
      return nil
    }
    return parts[eIndex + 1].removingPercentEncoding ?? parts[eIndex + 1]
  }

  static func eventId(from raw: String?) -> String? {
    guard let raw = raw?.trimmingCharacters(in: .whitespacesAndNewlines), !raw.isEmpty else {
      return nil
    }
    if let url = URL(string: raw), url.scheme != nil {
      return eventId(from: url)
    }
    if let url = URL(string: "https://\(defaultHost)\(raw.hasPrefix("/") ? raw : "/\(raw)")") {
      return eventId(from: url)
    }
    return nil
  }
}

private extension String {
  var nilIfEmpty: String? { isEmpty ? nil : self }
}
