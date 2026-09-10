import SwiftUI

struct AppButtonIcon: View {
  let imageName: String
  let action: () -> Void
  var size: CGFloat = AppTheme.ButtonMetrics.controlSize
  var iconSize: CGFloat = AppTheme.ButtonMetrics.iconSize
  var backgroundColor: Color = AppTheme.Colors.backgroundElevated
  var iconColor: Color = AppTheme.Colors.backgroundPrimary
  var accessibilityLabel: String = ""
  var iconWidth: CGFloat? = nil
  var iconHeight: CGFloat? = nil
  var trackingEvent: String? = nil
  var trackingWhat: String = ""
  var trackingWhy: String = "user_tap"
  var trackingExtras: [String: Any] = [:]

  var body: some View {
    Button(action: {
      if let trackingEvent {
        ClipMixpanelClient.shared.trackEvent(
          trackingEvent,
          what: trackingWhat.isEmpty ? imageName : trackingWhat,
          why: trackingWhy,
          extras: trackingExtras
        )
      }
      action()
    }) {
      Image(imageName)
        .resizable()
        .scaledToFit()
        .frame(
          width: iconWidth ?? iconSize,
          height: iconHeight ?? iconSize
        )
        .foregroundColor(iconColor)
        .frame(width: size, height: size)
        .background(
          Circle()
            .fill(backgroundColor)
        )
        .shadow(color: AppTheme.Colors.backgroundPrimary.opacity(0.35), radius: 8, y: 4)
    }
    .buttonStyle(AppButtonPressedStyle())
    .accessibilityLabel(accessibilityLabel)
  }
}
