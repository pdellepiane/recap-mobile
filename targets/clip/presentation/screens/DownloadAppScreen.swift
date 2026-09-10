import SwiftUI

struct DownloadAppScreen: View {
  @EnvironmentObject private var session: ClipSessionViewModel
  @ObservedObject var eventDetail: EventDetailViewModel
  @Environment(\.dismiss) private var dismiss

  var body: some View {
    GeometryReader { geo in
      ScrollView(.vertical, showsIndicators: false) {
        VStack(spacing: 0) {
          header
            .padding(.top, 8)

          Image("download-logo-header")
            .resizable()
            .scaledToFit()
            .frame(height: AppTheme.DownloadMetrics.logoHeight)
            .padding(.top, 6)
            .accessibilityLabel(ClipStrings.downloadBrandName)

          DownloadAppCollage(challenges: eventDetail.challenges)
            .padding(.top, 10)

          DownloadAppFeatureList()
            .padding(.top, 18)

          Spacer(minLength: 28)

          downloadCta
            .padding(.horizontal, AppTheme.DownloadMetrics.horizontalInset)
            .padding(.bottom, 18)
        }
        .frame(minHeight: geo.size.height)
      }
    }
    .background(AppTheme.DownloadMetrics.background.ignoresSafeArea())
    .background(InteractivePopGestureEnabler())
    .onAppear {
      if case .download = session.route { return }
      ClipMixpanelClient.shared.trackRouteEnter(
        routePath: "/clip/download",
        routeSegments: ["clip", "download"],
        routeParams: session.event.map { ["eventId": $0.id] } ?? [:]
      )
    }
  }

  private var header: some View {
    ZStack {
      Text(ClipStrings.downloadTitle)
        .font(AppTheme.Typography.signikaRegular(AppTheme.DownloadMetrics.titleSize))
        .foregroundColor(AppTheme.DownloadMetrics.logoCream)
        .accessibilityAddTraits(.isHeader)

      HStack {
        backButton
        Spacer(minLength: 0)
      }
    }
    .padding(.horizontal, 16)
    .frame(height: AppTheme.DownloadMetrics.headerHeight)
  }

  private var backButton: some View {
    Button(action: goBack) {
      Image("back-icon")
        .renderingMode(.template)
        .resizable()
        .scaledToFit()
        .frame(
          width: AppTheme.DownloadMetrics.backIconSize,
          height: AppTheme.DownloadMetrics.backIconSize
        )
        .foregroundColor(AppTheme.DownloadMetrics.logoCream)
        .frame(
          width: AppTheme.DownloadMetrics.backButtonSize,
          height: AppTheme.DownloadMetrics.backButtonSize
        )
        .contentShape(Rectangle())
    }
    .buttonStyle(AppButtonPressedStyle())
    .accessibilityLabel(ClipStrings.downloadBack)
  }

  private var downloadCta: some View {
    Button {
      ClipMixpanelClient.shared.trackEvent(
        ClipAnalyticsEvents.tapDownloadApp,
        what: "download_app_cta",
        why: "user_navigation"
      )
      ClipAppStoreOverlay.present()
    } label: {
      Text(ClipStrings.downloadCta)
        .font(AppTheme.Typography.bold(18))
        .foregroundColor(AppTheme.Colors.backgroundPrimary)
        .frame(maxWidth: .infinity, minHeight: AppTheme.DownloadMetrics.ctaHeight)
        .background(
          RoundedRectangle(
            cornerRadius: AppTheme.DownloadMetrics.ctaCornerRadius,
            style: .continuous
          )
          .fill(AppTheme.DownloadMetrics.ctaFill)
        )
    }
    .buttonStyle(AppButtonPressedStyle())
    .accessibilityLabel(ClipStrings.downloadCta)
  }

  private func goBack() {
    ClipMixpanelClient.shared.trackEvent(
      ClipAnalyticsEvents.tapBackButton,
      what: "clip_download_back",
      why: "user_navigation"
    )
    dismiss()
  }
}
