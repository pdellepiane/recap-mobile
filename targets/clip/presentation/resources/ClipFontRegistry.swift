import CoreText
import Foundation

enum ClipFontRegistry {
  private static let fileNames = [
    AppTheme.Typography.plusJakartaSansRegular,
    AppTheme.Typography.plusJakartaSansMedium,
    AppTheme.Typography.plusJakartaSansSemiBold,
    AppTheme.Typography.plusJakartaSansBold,
    AppTheme.Typography.signikaRegular,
    AppTheme.Typography.signikaLight,
    AppTheme.Typography.signikaSemiBold,
  ]

  static func registerIfNeeded() {
    for name in fileNames {
      guard let url = fontURL(named: name) else { continue }
      CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
    }
  }

  private static func fontURL(named name: String) -> URL? {
    let bundle = Bundle.main
    if let url = bundle.url(forResource: name, withExtension: "ttf") {
      return url
    }

    for directory in ["fonts", "assets", "assets/fonts", "Fonts"] {
      if let url = bundle.url(forResource: name, withExtension: "ttf", subdirectory: directory) {
        return url
      }
    }

    let enumerator = FileManager.default.enumerator(
      at: bundle.bundleURL,
      includingPropertiesForKeys: nil
    )
    while let url = enumerator?.nextObject() as? URL {
      if url.pathExtension == "ttf", url.deletingPathExtension().lastPathComponent == name {
        return url
      }
    }
    return nil
  }
}
