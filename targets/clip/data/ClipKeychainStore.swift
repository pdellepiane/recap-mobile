import Foundation
import Security

/// Persists the clip guest session. Identity is the JWT from `POST /api/clip/start`, not a locally generated token.
enum ClipKeychainStore {
  private static let service = "com.sinenvolturas.recap.clip"
  private static let accessGroup = "group.com.sinenvolturas.recap"
  private static let legacyDeviceGuestIdKey = "recap.clip.deviceGuestId"

  static func loadSession(eventId: String) -> ClipGuestSession? {
    deleteLegacyDeviceGuestId()
    guard let raw = string(forKey: sessionKey(eventId)),
          let data = raw.data(using: .utf8)
    else { return nil }
    return try? JSONDecoder().decode(ClipGuestSession.self, from: data)
  }

  static func saveSession(_ session: ClipGuestSession) {
    deleteLegacyDeviceGuestId()
    guard let data = try? JSONEncoder().encode(session),
          let raw = String(data: data, encoding: .utf8)
    else { return }
    setString(raw, forKey: sessionKey(session.eventId))
  }

  static func deleteSession(eventId: String) {
    var query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: service,
      kSecAttrAccount as String: sessionKey(eventId),
    ]
    #if !targetEnvironment(simulator)
    query[kSecAttrAccessGroup as String] = accessGroup
    #endif
    SecItemDelete(query as CFDictionary)
  }

  private static func sessionKey(_ eventId: String) -> String {
    "recap.clip.guestSession.\(eventId)"
  }

  private static func deleteLegacyDeviceGuestId() {
    var query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: service,
      kSecAttrAccount as String: legacyDeviceGuestIdKey,
    ]
    #if !targetEnvironment(simulator)
    query[kSecAttrAccessGroup as String] = accessGroup
    #endif
    SecItemDelete(query as CFDictionary)
  }

  private static func string(forKey key: String) -> String? {
    var query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: service,
      kSecAttrAccount as String: key,
      kSecReturnData as String: true,
      kSecMatchLimit as String: kSecMatchLimitOne,
    ]
    #if !targetEnvironment(simulator)
    query[kSecAttrAccessGroup as String] = accessGroup
    #endif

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
    #if !targetEnvironment(simulator)
    query[kSecAttrAccessGroup as String] = accessGroup
    #endif

    SecItemDelete(query as CFDictionary)
    query[kSecValueData as String] = data
    query[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
    SecItemAdd(query as CFDictionary, nil)
  }
}
