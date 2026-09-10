import SwiftUI

struct CameraViewHeader: View {
  let title: String
  let onClose: () -> Void

  var body: some View {
    ZStack(alignment: .top) {
      LinearGradient(
        colors: [AppTheme.Colors.black55, Color.black.opacity(0)],
        startPoint: .top,
        endPoint: .bottom
      )
      .frame(height: AppTheme.PreviewMetrics.topGradientHeight)
      .frame(maxWidth: .infinity, alignment: .top)
      .allowsHitTesting(false)

      ZStack {
        HStack(spacing: 0) {
          AppButtonIcon(imageName: "close-icon", action: onClose, size: AppTheme.CloseButtonMetrics.size, iconSize: AppTheme.CloseButtonMetrics.iconSize, accessibilityLabel: ClipStrings.close, trackingEvent: ClipAnalyticsEvents.tapCloseButton, trackingWhat: "clip_camera_close", trackingWhy: "user_navigation")
          .zIndex(1)

          Spacer(minLength: 0)
        }

        Text(title)
          .font(AppTheme.Typography.signikaRegular(20))
          .foregroundColor(AppTheme.Colors.textPrimary)
          .lineSpacing(2)
          .lineLimit(2)
          .multilineTextAlignment(.center)
          .padding(.horizontal, AppTheme.PreviewMetrics.closeButtonSize + AppTheme.PreviewMetrics.headerHorizontalPadding)
          .allowsHitTesting(false)
      }
      .padding(.horizontal, AppTheme.PreviewMetrics.headerHorizontalPadding)
      .padding(.top, AppTheme.PreviewMetrics.headerTopPadding)
    }
    .frame(maxWidth: .infinity, alignment: .top)
  }
}
