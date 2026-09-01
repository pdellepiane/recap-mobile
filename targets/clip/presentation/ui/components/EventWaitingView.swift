import SwiftUI

struct EventWaitingView: View {
  var body: some View {
    VStack(spacing: 12) {
      Image(systemName: "qrcode.viewfinder")
        .font(.system(size: 48, weight: .semibold))
        .foregroundStyle(AppTheme.Colors.accentPrimary)

      Text(ClipStrings.waitingTitle)
        .font(AppTheme.Typography.semiBold(20))
        .foregroundStyle(AppTheme.Colors.textPrimary)
        .multilineTextAlignment(.center)

      Text(ClipStrings.waitingBody)
        .foregroundStyle(AppTheme.Colors.white85)
        .multilineTextAlignment(.center)
        .padding(.horizontal, 20)
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .center)
    .background(AppTheme.Colors.backgroundPrimary)
  }
}
