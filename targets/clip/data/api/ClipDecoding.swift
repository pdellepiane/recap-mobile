import Foundation

enum ClipDecoding {
  static func int<K: CodingKey>(_ container: KeyedDecodingContainer<K>, _ key: K) -> Int? {
    if let value = try? container.decode(Int.self, forKey: key) {
      return value
    }
    if let raw = try? container.decode(String.self, forKey: key) {
      return Int(raw.trimmingCharacters(in: .whitespacesAndNewlines))
    }
    return nil
  }

  static func bool<K: CodingKey>(
    _ container: KeyedDecodingContainer<K>,
    _ key: K,
    default defaultValue: Bool = false
  ) -> Bool {
    if let value = try? container.decode(Bool.self, forKey: key) {
      return value
    }
    if let value = try? container.decode(Int.self, forKey: key) {
      return value != 0
    }
    return defaultValue
  }
}
