import SwiftUI

/// Recap color tokens (`src/ui/colors.ts`) for Live Activity surfaces.
enum RecapLiveActivityTheme {
  static let background = Color(red: 34 / 255, green: 34 / 255, blue: 34 / 255)
  static let backgroundSecondary = Color(red: 42 / 255, green: 42 / 255, blue: 42 / 255)
  static let accent = Color(red: 204 / 255, green: 255 / 255, blue: 45 / 255)
  static let brand = Color(red: 137 / 255, green: 66 / 255, blue: 254 / 255)
  static let cream = Color(red: 250 / 255, green: 239 / 255, blue: 239 / 255)
  static let textPrimary = Color.white
  static let textSecondary = Color(red: 179 / 255, green: 179 / 255, blue: 179 / 255)
  static let onAccent = Color.black
  static let divider = Color.white.opacity(0.18)

  static let compactLogoSize: CGFloat = 36
  static let expandedLogoSize: CGFloat = 44
  static let compactCameraSize: CGFloat = 36
  static let compactHeight: CGFloat = 56
  static let expandedMinHeight: CGFloat = 132
  static let horizontalPadding: CGFloat = 14
  static let compactCorner: CGFloat = 10
  static let expandedCorner: CGFloat = 12
}
