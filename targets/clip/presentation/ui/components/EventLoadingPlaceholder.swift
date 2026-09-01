import SwiftUI

struct EventLoadingPlaceholder: View {
  let height: CGFloat = 260

  var body: some View {
    ZStack {
      AppTheme.Colors.backgroundElevated
        .frame(height: height)

      VStack {
        ProgressView()
          .progressViewStyle(.circular)
          .tint(AppTheme.Colors.accentPrimary)
          .scaleEffect(1.5, anchor: .center)
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
  }
}
