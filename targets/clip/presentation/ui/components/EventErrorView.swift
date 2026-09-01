import SwiftUI

struct EventErrorView: View {
  let message: String

  var body: some View {
    VStack(spacing: 16) {
      Image(systemName: "exclamationmark.circle.fill")
        .font(.system(size: 48, weight: .semibold))
        .foregroundStyle(AppTheme.Colors.errorColor)

      Text(message)
        .foregroundStyle(AppTheme.Colors.white85)
        .multilineTextAlignment(.center)
        .padding(.horizontal, 20)
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .center)
    .background(AppTheme.Colors.backgroundPrimary)
  }
}
