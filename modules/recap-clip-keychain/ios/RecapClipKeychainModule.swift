import ExpoModulesCore
import Foundation
import Security

/// Reads App Clip guest JWTs written by `ClipKeychainStore` (App Group file + defaults).
public class RecapClipKeychainModule: Module {
  private enum Store {
    static let service = "com.sinenvolturas.recap.clip"
    static let appGroup = "group.com.sinenvolturas.recap"
    static let sessionPrefix = "recap.clip.guestSession."
    static let defaultsSessionsKey = "recap.clip.guestSessions"
    static let sessionsFileName = "clip-guest-sessions.json"
    static let legacyDeviceGuestIdKey = "recap.clip.deviceGuestId"
  }

  public func definition() -> ModuleDefinition {
    Name("RecapClipKeychain")

    AsyncFunction("getStoredGuestSessions") { () -> [[String: String]] in
      Self.deleteLegacyDeviceGuestId()
      let sessions = Self.loadAllSessions()
      NSLog(
        "[Recap] clip merge sessions from App Group count=%d",
        sessions.count
      )
      return sessions.map { session in
        [
          "eventId": session.eventId,
          "token": session.token,
          "tokenType": session.tokenType,
          "name": session.name,
          "invitationCode": session.invitationCode,
        ]
      }
    }

    AsyncFunction("deleteGuestSession") { (eventId: String) in
      Self.deleteSession(eventId: eventId)
    }
  }

  private struct GuestSession: Decodable {
    let eventId: String
    let token: String
    let tokenType: String
    let name: String
    let invitationCode: String

    enum CodingKeys: String, CodingKey {
      case eventId, token, guestToken, tokenType, name, invitationCode
    }

    init(from decoder: Decoder) throws {
      let container = try decoder.container(keyedBy: CodingKeys.self)
      eventId = try container.decode(String.self, forKey: .eventId)
      token =
        try container.decodeIfPresent(String.self, forKey: .token)
        ?? container.decode(String.self, forKey: .guestToken)
      tokenType = try container.decodeIfPresent(String.self, forKey: .tokenType) ?? "Bearer"
      name = try container.decode(String.self, forKey: .name)
      invitationCode = try container.decodeIfPresent(String.self, forKey: .invitationCode) ?? ""
    }
  }

  private static func loadAllSessions() -> [GuestSession] {
    var byEventId: [String: GuestSession] = [:]
    merge(&byEventId, from: defaultsSessions())
    merge(&byEventId, from: fileSessions())
    for eventId in loadSessionEventIds() {
      guard let raw = string(forKey: sessionKey(eventId)),
            let session = decodeSession(raw)
      else { continue }
      byEventId[eventId] = session
    }
    return Array(byEventId.values)
  }

  private static func merge(_ into: inout [String: GuestSession], from rawById: [String: String]) {
    for (eventId, raw) in rawById {
      if let session = decodeSession(raw) {
        into[eventId] = session
      }
    }
  }

  private static func decodeSession(_ raw: String) -> GuestSession? {
    guard let data = raw.data(using: .utf8) else { return nil }
    return try? JSONDecoder().decode(GuestSession.self, from: data)
  }

  private static func sharedContainerURL() -> URL? {
    FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: Store.appGroup)
  }

  private static func sessionsFileURL() -> URL? {
    sharedContainerURL()?.appendingPathComponent(Store.sessionsFileName)
  }

  private static func fileSessions() -> [String: String] {
    guard let url = sessionsFileURL(),
          let data = try? Data(contentsOf: url),
          let parsed = try? JSONSerialization.jsonObject(with: data) as? [String: String]
    else { return [:] }
    return parsed
  }

  private static func writeFileSessions(_ all: [String: String]) {
    guard let url = sessionsFileURL() else { return }
    guard let data = try? JSONSerialization.data(withJSONObject: all, options: [.prettyPrinted]) else {
      return
    }
    try? data.write(to: url, options: [.atomic])
  }

  private static func defaultsSessions() -> [String: String] {
    UserDefaults(suiteName: Store.appGroup)?
      .dictionary(forKey: Store.defaultsSessionsKey) as? [String: String] ?? [:]
  }

  private static func deleteSessionFromDefaults(eventId: String) {
    guard let defaults = UserDefaults(suiteName: Store.appGroup) else { return }
    var all = defaultsSessions()
    all.removeValue(forKey: eventId)
    defaults.set(all, forKey: Store.defaultsSessionsKey)
    defaults.synchronize()
  }

  private static func deleteSessionFromFile(eventId: String) {
    var all = fileSessions()
    all.removeValue(forKey: eventId)
    writeFileSessions(all)
  }

  private static func loadSessionEventIds() -> [String] {
    var query = baseQuery(returnData: false)
    query[kSecReturnAttributes as String] = true
    query[kSecMatchLimit as String] = kSecMatchLimitAll

    var result: CFTypeRef?
    let status = SecItemCopyMatching(query as CFDictionary, &result)
    guard status == errSecSuccess, let items = result as? [[String: Any]] else {
      return []
    }

    return items.compactMap { item in
      guard let account = item[kSecAttrAccount as String] as? String,
            account.hasPrefix(Store.sessionPrefix)
      else { return nil }
      return String(account.dropFirst(Store.sessionPrefix.count))
    }
  }

  private static func deleteSession(eventId: String) {
    var query = baseQuery(returnData: false)
    query[kSecAttrAccount as String] = sessionKey(eventId)
    SecItemDelete(query as CFDictionary)
    deleteSessionFromDefaults(eventId: eventId)
    deleteSessionFromFile(eventId: eventId)
  }

  private static func deleteLegacyDeviceGuestId() {
    var query = baseQuery(returnData: false)
    query[kSecAttrAccount as String] = Store.legacyDeviceGuestIdKey
    SecItemDelete(query as CFDictionary)
  }

  private static func string(forKey key: String) -> String? {
    var query = baseQuery(returnData: true)
    query[kSecAttrAccount as String] = key
    query[kSecMatchLimit as String] = kSecMatchLimitOne

    var item: CFTypeRef?
    let status = SecItemCopyMatching(query as CFDictionary, &item)
    guard status == errSecSuccess, let data = item as? Data else { return nil }
    return String(data: data, encoding: .utf8)
  }

  private static func sessionKey(_ eventId: String) -> String {
    "\(Store.sessionPrefix)\(eventId)"
  }

  private static func baseQuery(returnData: Bool) -> [String: Any] {
    var query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: Store.service,
    ]
    if returnData {
      query[kSecReturnData as String] = true
    }
    return query
  }
}
