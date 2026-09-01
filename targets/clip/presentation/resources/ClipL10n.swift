import Foundation

enum ClipL10n {
  static let supportedLocales = ["en", "es"]
  static let fallbackLocale = "en"

  static func t(_ key: String, _ vars: [String: CustomStringConvertible] = [:]) -> String {
    var result = value(for: key.split(separator: ".").map(String.init), in: table) ?? key
    for (name, val) in vars {
      result = result.replacingOccurrences(of: "{{\(name)}}", with: String(describing: val))
    }
    return result
  }

  private static let table: [String: Any] = {
    loadTable(locale: resolvedLocale()) ?? loadTable(locale: fallbackLocale) ?? [:]
  }()

  private static func resolvedLocale() -> String {
    let code = Locale.current.language.languageCode?.identifier.lowercased() ?? fallbackLocale
    if code.hasPrefix("es") {
      return "es"
    }
    return fallbackLocale
  }

  private static func loadTable(locale: String) -> [String: Any]? {
    guard let url = jsonURL(for: locale),
          let data = try? Data(contentsOf: url),
          let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
    else {
      return nil
    }
    return json
  }

  private static func jsonURL(for locale: String) -> URL? {
    let bundle = Bundle.main
    if let url = bundle.url(forResource: locale, withExtension: "json", subdirectory: "locales") {
      return url
    }
    if let url = bundle.url(forResource: locale, withExtension: "json", subdirectory: "assets/locales") {
      return url
    }
    if let url = bundle.url(forResource: locale, withExtension: "json") {
      return url
    }

    let enumerator = FileManager.default.enumerator(
      at: bundle.bundleURL,
      includingPropertiesForKeys: nil
    )
    while let url = enumerator?.nextObject() as? URL {
      if url.pathExtension == "json", url.deletingPathExtension().lastPathComponent == locale {
        return url
      }
    }
    return nil
  }

  private static func value(for path: [String], in node: Any) -> String? {
    guard let first = path.first else {
      return node as? String
    }
    guard let dict = node as? [String: Any], let next = dict[first] else {
      return nil
    }
    return value(for: Array(path.dropFirst()), in: next)
  }
}
