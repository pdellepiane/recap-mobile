import SwiftUI

struct FloatingCameraFab: View {
  let onPress: () -> Void
  var showTooltip: Bool = true

  var body: some View {
    HStack(alignment: .center, spacing: AppTheme.EventDetailMetrics.fabTooltipGap) {
      if showTooltip {
        tooltip
      }

      fabButton
    }
  }

  private var tooltip: some View {
    Button(action: onPress) {
      HStack(spacing: 13) {
        Text(ClipStrings.uploadFirstPhoto)
          .font(AppTheme.Typography.signikaRegular(14))
          .foregroundColor(AppTheme.Colors.backgroundPrimary)
        Image("caret-right-icon")
          .renderingMode(.template)
          .resizable()
          .scaledToFit()
          .frame(
            width: AppTheme.TooltipMetrics.caretIconSize,
            height: AppTheme.TooltipMetrics.caretIconSize
          )
          .foregroundColor(AppTheme.Colors.backgroundPrimary)
      }
      .padding(.horizontal, AppTheme.TooltipMetrics.horizontalPadding)
      .padding(.vertical, AppTheme.TooltipMetrics.verticalPadding)
      .background(RoundedRectangle(cornerRadius: AppTheme.TooltipMetrics.cornerRadius).fill(AppTheme.Colors.textPrimary))
      .shadow(color: AppTheme.Colors.backgroundPrimary.opacity(0.35), radius: 8, y: 4)
    }
    .buttonStyle(AppButtonPressedStyle())
    .accessibilityLabel(ClipStrings.uploadFirstPhoto)
  }

  private var fabButton: some View {
    Button(action: onPress) {
      Image("camera-icon")
        .resizable()
        .scaledToFit()
        .frame(
          width: AppTheme.FloatingButtonMetrics.fabIconSize,
          height: AppTheme.FloatingButtonMetrics.fabIconSize
        )
        .foregroundColor(AppTheme.Colors.backgroundPrimary)
        .frame(
          width: AppTheme.FloatingButtonMetrics.fabSize,
          height: AppTheme.FloatingButtonMetrics.fabSize
        )
        .background(Circle().fill(AppTheme.Colors.accentPrimary))
        .shadow(color: AppTheme.Colors.backgroundPrimary.opacity(0.35), radius: 8, y: 4)
    }
    .buttonStyle(AppButtonPressedStyle())
    .accessibilityLabel(ClipStrings.takePhoto)
  }
}
