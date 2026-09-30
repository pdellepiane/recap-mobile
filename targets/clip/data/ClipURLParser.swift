import Foundation

enum ClipURLParser {
  static let invitationCodeLength = 6

  private static let directQueryKeys = ["code", "invitation_code", "deep_link_sub1", "af_sub1"]
  private static let nestedQueryKeys = ["deep_link_value", "action", "af_dp", "link"]

  struct Invocation {
    var invitationCode: String?
    var eventId: String?
    var openCamera: Bool
  }

  /// App Clip / OneLink invocation, including Live Activity camera HTTPS URLs
  /// (`/e/{id}/camera?code=`).
  static func invocation(from url: URL) -> Invocation {
    var result = Invocation(
      invitationCode: invitationCode(from: url),
      eventId: nil,
      openCamera: false
    )
    let parts = url.path.split(separator: "/").map(String.init)
    if let eIndex = parts.firstIndex(where: { $0.lowercased() == "e" }), eIndex + 1 < parts.count {
      let eventId = parts[eIndex + 1]
      if !eventId.isEmpty, eventId.lowercased() != "camera" {
        result.eventId = eventId
      }
      if eIndex + 2 < parts.count, parts[eIndex + 2].lowercased() == "camera" {
        result.openCamera = true
      }
    }
    if parts.contains(where: { $0.lowercased() == "camera" }) {
      result.openCamera = true
    }
    if let cameraFlag = queryValue(in: url, names: ["camera"]),
       ["1", "true", "yes"].contains(cameraFlag.lowercased())
    {
      result.openCamera = true
    }
    return result
  }

  /// Reads a 6-character invite code from OneLink / App Clip URLs.
  ///
  /// Supports `?code=`, `?invitation_code=`, AppsFlyer `deep_link_value` / `af_dp`,
  /// and path forms like `/invite/ABC123`.
  static func invitationCode(from url: URL?) -> String? {
    guard let url else { return nil }
    if let raw = queryValue(in: url, names: directQueryKeys) {
      return normalize(raw)
    }
    for nested in queryValueList(in: url, names: nestedQueryKeys) {
      if let code = invitationCode(from: nested) {
        return code
      }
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

  static func invitationCode(fromAppsFlyerClickEvent event: [AnyHashable: Any]) -> String? {
    for key in directQueryKeys {
      if let value = stringValue(event[key]), let code = normalize(value) {
        return code
      }
    }
    for key in nestedQueryKeys {
      if let value = stringValue(event[key]), let code = invitationCode(from: value) {
        return code
      }
    }
    return nil
  }

  static func normalize(_ value: String) -> String? {
    let alphanumeric = value.uppercased().filter { $0.isLetter || $0.isNumber }
    let sliced = String(alphanumeric.prefix(invitationCodeLength))
    return sliced.count == invitationCodeLength ? sliced : nil
  }

  private static func queryValue(in url: URL, names: [String]) -> String? {
    queryValueList(in: url, names: names).first
  }

  private static func queryValueList(in url: URL, names: [String]) -> [String] {
    let items = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems ?? []
    var values: [String] = []
    for name in names {
      if let value = items.first(where: { $0.name.caseInsensitiveCompare(name) == .orderedSame })?
        .value
      {
        values.append(value.removingPercentEncoding ?? value)
      }
    }
    return values
  }

  private static func stringValue(_ value: Any?) -> String? {
    if let text = value as? String {
      let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
      return trimmed.isEmpty ? nil : trimmed
    }
    return nil
  }
}
