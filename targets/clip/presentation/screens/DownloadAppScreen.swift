import SwiftUI

struct DownloadAppScreen: View {
  @EnvironmentObject private var session: ClipSessionViewModel
  @Environment(\.dismiss) private var dismiss

  var body: some View {
    GeometryReader { geo in
      ScrollView(.vertical, showsIndicators: false) {
        VStack(spacing: 0) {
          header
            .padding(.top, 4)

          Image("logo-header-icon")
            .resizable()
            .scaledToFit()
            .frame(height: 70)
            .padding(.bottom, 4)
            .accessibilityLabel(ClipStrings.downloadBrandName)

          DownloadAppCollage(coverImageUrl: session.event?.coverImageUrl)
            .padding(.top, 4)

          DownloadAppFeatureList()
            .padding(.top, 8)

          Spacer(minLength: 20)

          AppButton(
            text: ClipStrings.downloadCta,
            action: ClipAppStoreOverlay.present,
            accessibilityLabel: ClipStrings.downloadCta
          )
            .padding(.horizontal, AppTheme.DownloadMetrics.horizontalInset)
            .padding(.bottom, 10)
        }
        .frame(minHeight: geo.size.height)
      }
    }
    .background(AppTheme.DownloadMetrics.background.ignoresSafeArea())
  }

  private var header: some View {
    HStack {
      AppButtonIcon(
        imageName: "back-icon",
        action: goBack,
        iconSize: AppTheme.DownloadMetrics.backIconSize,
        accessibilityLabel: ClipStrings.downloadBack
      )
      .padding(.leading, 45)
      Spacer(minLength: 0)
    }
  }

  private func goBack() {
    if case .download = session.route {
      session.goToDetail()
    } else {
      dismiss()
    }
  }
}
