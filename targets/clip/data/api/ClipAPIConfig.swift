import Foundation

enum ClipAPIConfig {
  static let defaultBaseURLString = "https://api.somosrecap.com"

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

  /// Matches profile footer: `V {marketingVersion}{D|P}`.
  static var displayVersion: String {
    "V \(shortVersion)\(apiTargetSuffix)"
  }

  static var shortVersion: String {
    (Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String)?
      .trimmingCharacters(in: .whitespacesAndNewlines)
      .nilIfEmpty ?? "0"
  }

  static var apiTargetSuffix: String {
    apiTarget == "production" ? "P" : "D"
  }

  private static var apiTarget: String {
    let fromEnv = ProcessInfo.processInfo.environment["EXPO_PUBLIC_API_TARGET"]?
      .trimmingCharacters(in: .whitespacesAndNewlines)
      .lowercased()
      .nilIfEmpty
    let fromPlist = (Bundle.main.object(forInfoDictionaryKey: "RecapAPITarget") as? String)?
      .trimmingCharacters(in: .whitespacesAndNewlines)
      .lowercased()
      .nilIfEmpty
    if let explicit = fromEnv ?? fromPlist, explicit == "dev" || explicit == "production" {
      return explicit
    }
    let host = baseURL.host?.lowercased() ?? ""
    return host.contains("dev.") ? "dev" : "production"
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
