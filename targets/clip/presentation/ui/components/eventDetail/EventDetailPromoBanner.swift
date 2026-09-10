import SwiftUI

struct EventDetailPromoBanner: View {
  var onSeeMoreTap: () -> Void = {}

  private typealias Metrics = AppTheme.PromoBannerMetrics

  var body: some View {
    Color.clear
      .aspectRatio(Metrics.figmaWidth / Metrics.figmaHeight, contentMode: .fit)
      .overlay {
        GeometryReader { geo in
          let scale = geo.size.width / Metrics.figmaWidth
          figmaLayout
            .frame(width: Metrics.figmaWidth, height: Metrics.figmaHeight, alignment: .topLeading)
            .scaleEffect(scale, anchor: .topLeading)
            .frame(width: geo.size.width, height: geo.size.height, alignment: .topLeading)
        }
      }
      .padding(.bottom, AppTheme.EventDetailMetrics.promoBottom)
  }

  private var figmaLayout: some View {
    ZStack(alignment: .topLeading) {
      RoundedRectangle(
        cornerRadius: AppTheme.EventDetailMetrics.promoRadius,
        style: .circular
      )
      .fill(Metrics.fill)

      collage
        .frame(width: Metrics.figmaWidth, height: Metrics.figmaHeight, alignment: .topLeading)
        .allowsHitTesting(false)

      copyColumn
    }
  }

  private var collage: some View {
    ZStack(alignment: .topLeading) {
      placed("banner-union", size: Metrics.unionSize, origin: Metrics.unionOrigin)
      placed("banner-subtract", size: Metrics.subtractSize, origin: Metrics.subtractOrigin)
      placed("banner-photo", size: Metrics.photoSize, origin: Metrics.photoOrigin)
      placed("banner-photo-likes-icon", size: Metrics.likesSize, origin: Metrics.likesOrigin)
      placed("banner-party-icon", size: Metrics.partySize, origin: Metrics.partyOrigin)
      placed("banner-love-icon", size: Metrics.loveSize, origin: Metrics.loveOrigin)
    }
  }

  private var copyColumn: some View {
    VStack(alignment: .leading, spacing: Metrics.copyButtonSpacing) {
      Text(ClipStrings.promoBody)
        .font(AppTheme.Typography.signikaRegular(Metrics.bodySize))
        .lineSpacing(Metrics.bodyLineSpacing)
        .foregroundColor(.white)
        .fixedSize(horizontal: false, vertical: true)
        .frame(maxWidth: Metrics.copyMaxWidth, alignment: .leading)

      seeMoreButton
    }
    .padding(.leading, Metrics.copyLeading)
    .padding(.top, Metrics.copyTop)
  }

  private var seeMoreButton: some View {
    Button(action: {
      ClipMixpanelClient.shared.trackEvent(
        ClipAnalyticsEvents.tapBanner,
        what: "clip_promo_see_more",
        why: "user_navigation"
      )
      onSeeMoreTap()
    }) {
      HStack(spacing: Metrics.buttonIconSpacing) {
        Text(ClipStrings.seeMore)
          .font(AppTheme.Typography.signikaSemiBold(Metrics.buttonFontSize))
        Image(systemName: "arrow.right")
          .font(.system(size: Metrics.buttonArrowSize, weight: .semibold))
      }
      .foregroundColor(.white)
      .frame(width: Metrics.buttonWidth, height: Metrics.buttonHeight)
      .background(
        RoundedRectangle(cornerRadius: Metrics.buttonCornerRadius, style: .continuous)
          .fill(AppTheme.Colors.backgroundPrimary)
      )
    }
    .buttonStyle(AppButtonPressedStyle())
    .accessibilityLabel(ClipStrings.seeMore)
  }

  private func placed(_ name: String, size: CGSize, origin: CGPoint) -> some View {
    Group {
      if let image = ClipBundledImage.named(name) {
        Image(uiImage: image)
          .resizable()
          .interpolation(.high)
          .scaledToFit()
      } else {
        Image(name)
          .resizable()
          .interpolation(.high)
          .scaledToFit()
      }
    }
    .frame(width: size.width, height: size.height)
    .offset(x: origin.x, y: origin.y)
  }
}
