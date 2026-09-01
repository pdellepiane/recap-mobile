import ExpoModulesCore
import Foundation
import Security

/// Reads App Clip guest JWTs written by `ClipKeychainStore` in the RecapClip target.
public class RecapClipKeychainModule: Module {
  private enum Keychain {
    static let service = "com.sinenvolturas.recap.clip"
    static let accessGroup = "group.com.sinenvolturas.recap"
    static let sessionPrefix = "recap.clip.guestSession."
    static let legacyDeviceGuestIdKey = "recap.clip.deviceGuestId"
  }

  public func definition() -> ModuleDefinition {
    Name("RecapClipKeychain")

    AsyncFunction("getStoredGuestSessions") { () -> [[String: String]] in
      Self.deleteLegacyDeviceGuestId()
      return Self.loadAllSessions().map { session in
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
    loadSessionEventIds().compactMap { eventId in
      guard let raw = string(forKey: sessionKey(eventId)),
            let data = raw.data(using: .utf8)
      else { return nil }
      return try? JSONDecoder().decode(GuestSession.self, from: data)
    }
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
            account.hasPrefix(Keychain.sessionPrefix)
      else { return nil }
      return String(account.dropFirst(Keychain.sessionPrefix.count))
    }
  }

  private static func deleteSession(eventId: String) {
    var query = baseQuery(returnData: false)
    query[kSecAttrAccount as String] = sessionKey(eventId)
    SecItemDelete(query as CFDictionary)
  }

  private static func deleteLegacyDeviceGuestId() {
    var query = baseQuery(returnData: false)
    query[kSecAttrAccount as String] = Keychain.legacyDeviceGuestIdKey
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
    "\(Keychain.sessionPrefix)\(eventId)"
  }

  private static func baseQuery(returnData: Bool) -> [String: Any] {
    var query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: Keychain.service,
    ]
    if returnData {
      query[kSecReturnData as String] = true
    }
    #if !targetEnvironment(simulator)
    query[kSecAttrAccessGroup as String] = Keychain.accessGroup
    #endif
    return query
  }
}
