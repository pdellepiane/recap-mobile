import Foundation

enum ClipURLParser {
  static let invitationCodeLength = 6

  /// Reads a 6-character invite code from OneLink / App Clip URLs (`?code=` or `?invitation_code=`).
  static func invitationCode(from url: URL?) -> String? {
    guard let url else { return nil }
    if let raw = queryValue(in: url, names: ["code", "invitation_code"]) {
      return normalize(raw)
    }
    let parts = url.path.split(separator: "/").map(String.init)
    if let inviteIndex = parts.firstIndex(of: "invite"), inviteIndex + 1 < parts.count {
      return normalize(parts[inviteIndex + 1])
    }
    return nil
  }

  static func invitationCode(from raw: String?) -> String? {
    guard let raw = raw?.trimmingCharacters(in: .whitespacesAndNewlines), !raw.isEmpty else {
      return nil
    }
    if let url = URL(string: raw), url.scheme != nil {
      return invitationCode(from: url)
    }
    if raw.contains("?") || raw.contains("/") {
      let withScheme = raw.hasPrefix("http") ? raw : "https://\(raw)"
      if let url = URL(string: withScheme) {
        return invitationCode(from: url)
      }
    }
    return normalize(raw)
  }

  static func normalize(_ value: String) -> String? {
    let alphanumeric = value.uppercased().filter { $0.isLetter || $0.isNumber }
    let sliced = String(alphanumeric.prefix(invitationCodeLength))
    return sliced.count == invitationCodeLength ? sliced : nil
  }

  private static func queryValue(in url: URL, names: [String]) -> String? {
    let components = URLComponents(url: url, resolvingAgainstBaseURL: false)
    let items = components?.queryItems ?? []
    for name in names {
      if let value = items.first(where: { $0.name.caseInsensitiveCompare(name) == .orderedSame })?
        .value
      {
        return value.removingPercentEncoding ?? value
      }
    }
    return nil
  }
}
