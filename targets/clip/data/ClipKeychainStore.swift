import Foundation
import Security

/// Persists the clip guest session from `POST /api/clip/start`.
/// Shared with the full app via the App Group container (not Keychain — access group -34018).
enum ClipKeychainStore {
  private static let service = "com.sinenvolturas.recap.clip"
  private static let appGroup = "group.com.sinenvolturas.recap"
  private static let defaultsSessionsKey = "recap.clip.guestSessions"
  private static let sessionsFileName = "clip-guest-sessions.json"
  private static let legacyDeviceGuestIdKey = "recap.clip.deviceGuestId"

  static func loadSession(eventId: String) -> ClipGuestSession? {
    deleteLegacyDeviceGuestId()
    if let session = decodeSession(fileSessions()[eventId]) {
      return session
    }
    if let session = decodeSession(defaultsSessions()[eventId]) {
      return session
    }
    return decodeSession(string(forKey: sessionKey(eventId)))
  }

  /// Same payload the full app reads via `getStoredClipGuestSessions()`.
  static func loadAllSessions() -> [ClipGuestSession] {
    deleteLegacyDeviceGuestId()
    var byEventId: [String: ClipGuestSession] = [:]
    merge(&byEventId, from: defaultsSessions())
    merge(&byEventId, from: fileSessions())
    for eventId in loadKeychainEventIds() {
      if let session = decodeSession(string(forKey: sessionKey(eventId))) {
        byEventId[eventId] = session
      }
    }
    return Array(byEventId.values)
  }

  static func logStoredSessions(_ reason: String) {
    let sessions = loadAllSessions()
    let payload: [[String: String]] = sessions.map { session in
      [
        "eventId": session.eventId,
        "tokenType": session.tokenType,
        "name": session.name,
        "invitationCode": session.invitationCode,
        "hasToken": session.token.isEmpty ? "false" : "true",
        "tokenLength": String(session.token.count),
      ]
    }
    let container = sharedContainerURL()?.path ?? "nil"
    NSLog(
      "[RecapClip] stored sessions (%@) count=%d container=%@ %@",
      reason,
      sessions.count,
      container,
      String(describing: payload)
    )
  }

  static func saveSession(_ session: ClipGuestSession) {
    deleteLegacyDeviceGuestId()
    guard let data = try? JSONEncoder().encode(session),
          let raw = String(data: data, encoding: .utf8)
    else { return }
    setString(raw, forKey: sessionKey(session.eventId))
    saveSessionToDefaults(eventId: session.eventId, raw: raw)
    saveSessionToFile(eventId: session.eventId, raw: raw)
    logStoredSessions("save eventId=\(session.eventId)")
  }

  static func deleteSession(eventId: String) {
    var query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: service,
      kSecAttrAccount as String: sessionKey(eventId),
    ]
    SecItemDelete(query as CFDictionary)
    deleteSessionFromDefaults(eventId: eventId)
    deleteSessionFromFile(eventId: eventId)
    logStoredSessions("delete eventId=\(eventId)")
  }

  private static func merge(_ into: inout [String: ClipGuestSession], from rawById: [String: String]) {
    for (eventId, raw) in rawById {
      if let session = decodeSession(raw) {
        into[eventId] = session
      }
    }
  }

  private static func loadKeychainEventIds() -> [String] {
    let query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: service,
      kSecReturnAttributes as String: true,
      kSecMatchLimit as String: kSecMatchLimitAll,
    ]
    var result: CFTypeRef?
    let status = SecItemCopyMatching(query as CFDictionary, &result)
    guard status == errSecSuccess, let items = result as? [[String: Any]] else {
      return []
    }
    let prefix = "recap.clip.guestSession."
    return items.compactMap { item in
      guard let account = item[kSecAttrAccount as String] as? String,
            account.hasPrefix(prefix)
      else { return nil }
      return String(account.dropFirst(prefix.count))
    }
  }

  private static func sessionKey(_ eventId: String) -> String {
    "recap.clip.guestSession.\(eventId)"
  }

  private static func decodeSession(_ raw: String?) -> ClipGuestSession? {
    guard let raw, let data = raw.data(using: .utf8) else { return nil }
    return try? JSONDecoder().decode(ClipGuestSession.self, from: data)
  }

  private static func sharedContainerURL() -> URL? {
    FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: appGroup)
  }

  private static func sessionsFileURL() -> URL? {
    sharedContainerURL()?.appendingPathComponent(sessionsFileName)
  }

  private static func fileSessions() -> [String: String] {
    guard let url = sessionsFileURL(),
          let data = try? Data(contentsOf: url),
          let parsed = try? JSONSerialization.jsonObject(with: data) as? [String: String]
    else { return [:] }
    return parsed
  }

  private static func writeFileSessions(_ all: [String: String]) {
    guard let url = sessionsFileURL() else {
      NSLog("[RecapClip] App Group container missing; cannot share sessions with the full app")
      return
    }
    do {
      let data = try JSONSerialization.data(withJSONObject: all, options: [.prettyPrinted])
      try data.write(to: url, options: [.atomic])
    } catch {
      NSLog("[RecapClip] App Group session file write failed: %@", error.localizedDescription)
    }
  }

  private static func saveSessionToFile(eventId: String, raw: String) {
    var all = fileSessions()
    all[eventId] = raw
    writeFileSessions(all)
  }

  private static func deleteSessionFromFile(eventId: String) {
    var all = fileSessions()
    all.removeValue(forKey: eventId)
    writeFileSessions(all)
  }

  private static func sharedDefaults() -> UserDefaults? {
    UserDefaults(suiteName: appGroup)
  }

  private static func defaultsSessions() -> [String: String] {
    sharedDefaults()?.dictionary(forKey: defaultsSessionsKey) as? [String: String] ?? [:]
  }

  private static func saveSessionToDefaults(eventId: String, raw: String) {
    guard let defaults = sharedDefaults() else { return }
    var all = defaultsSessions()
    all[eventId] = raw
    defaults.set(all, forKey: defaultsSessionsKey)
    defaults.synchronize()
  }

  private static func deleteSessionFromDefaults(eventId: String) {
    guard let defaults = sharedDefaults() else { return }
    var all = defaultsSessions()
    all.removeValue(forKey: eventId)
    defaults.set(all, forKey: defaultsSessionsKey)
    defaults.synchronize()
  }

  private static func deleteLegacyDeviceGuestId() {
    let query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: service,
      kSecAttrAccount as String: legacyDeviceGuestIdKey,
    ]
    SecItemDelete(query as CFDictionary)
  }

  private static func string(forKey key: String) -> String? {
    let query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: service,
      kSecAttrAccount as String: key,
      kSecReturnData as String: true,
      kSecMatchLimit as String: kSecMatchLimitOne,
    ]
    var item: CFTypeRef?
    let status = SecItemCopyMatching(query as CFDictionary, &item)
    guard status == errSecSuccess, let data = item as? Data else { return nil }
    return String(data: data, encoding: .utf8)
  }

  private static func setString(_ value: String, forKey key: String) {
    let data = Data(value.utf8)
    var query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: service,
      kSecAttrAccount as String: key,
    ]
    SecItemDelete(query as CFDictionary)
    query[kSecValueData as String] = data
    query[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
    let status = SecItemAdd(query as CFDictionary, nil)
    if status != errSecSuccess {
      NSLog("[RecapClip] local keychain save status=%d (shared store is App Group file)", status)
    }
  }
}
