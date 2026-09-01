import Foundation

enum ClipAPIConfig {
  static let defaultBaseURLString = "https://dev.api.somosrecap.com"

  static var baseURL: URL {
    let fromEnv = ProcessInfo.processInfo.environment["EXPO_PUBLIC_API_BASE_URL"]?
      .trimmingCharacters(in: .whitespacesAndNewlines)
      .nilIfEmpty
    let fromPlist = (Bundle.main.object(forInfoDictionaryKey: "RecapAPIBaseURL") as? String)?
      .trimmingCharacters(in: .whitespacesAndNewlines)
      .nilIfEmpty
    let raw = fromEnv ?? fromPlist ?? defaultBaseURLString
    let trimmed = raw.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
    return URL(string: trimmed) ?? URL(string: defaultBaseURLString)!
  }

  static func resolveAssetURL(_ path: String?) -> String? {
    let trimmed = path?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
    guard !trimmed.isEmpty else { return nil }
    if trimmed.hasPrefix("http://") || trimmed.hasPrefix("https://") {
      return trimmed
    }
    let suffix = trimmed.hasPrefix("/") ? trimmed : "/\(trimmed)"
    let base = baseURL.absoluteString.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
    return base + suffix
  }
}

extension String {
  var nilIfEmpty: String? { isEmpty ? nil : self }
}
