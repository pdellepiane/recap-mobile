import SwiftUI

struct AppTheme {
  struct Colors {
    // Background
    static let backgroundPrimary = Color(red: 0.133, green: 0.133, blue: 0.141)  // #222222
    static let backgroundSecondary = Color(red: 0.165, green: 0.165, blue: 0.165)  // #2A2A2A
    static let backgroundTertiary = Color(red: 0.2, green: 0.2, blue: 0.2)  // #333333
    static let backgroundElevated = Color(red: 0.239, green: 0.239, blue: 0.239)  // #3D3D3D

    // Neutral
    static let textPrimary = Color.white  // #FFFFFF
    static let textSecondary = Color(red: 0.702, green: 0.702, blue: 0.702)  // #B3B3B3
    static let textTertiary = Color(red: 0.541, green: 0.541, blue: 0.541)  // #8A8A8A
    static let textDisabled = Color(red: 0.361, green: 0.361, blue: 0.361)  // #5C5C5C

    // Accent (Lime Green)
    static let accentPrimary = Color(red: 0.714, green: 1.0, blue: 0.0)  // #B4FF00 (accent.500)
    static let accentDark = Color(red: 0.561, green: 0.749, blue: 0.118)  // #8FBF1E (accent.700)
    static let accentLight = Color(red: 0.902, green: 1.0, blue: 0.602)  // #E7FF9A (accent.300)

    // Brand (Purple)
    static let brandPrimary = Color(red: 0.537, green: 0.259, blue: 1.0)  // #8942FE (brand.500)
    static let brandDark = Color(red: 0.373, green: 0.169, blue: 0.847)  // #5F2BD8 (brand.700)
    static let brandLight = Color(red: 0.765, green: 0.651, blue: 1.0)  // #C3A6FF

    // States
    static let errorColor = Color(red: 1.0, green: 0.302, blue: 0.427)  // #FF4D6D
    static let warningColor = Color(red: 1.0, green: 0.722, blue: 0.0)  // #FFB800

    // Overlays
    static let black70 = Color.black.opacity(0.7)
    static let black55 = Color.black.opacity(0.55)
    static let white85 = Color.white.opacity(0.85)
    static let white60 = Color.white.opacity(0.6)
    static let white50 = Color.white.opacity(0.5)
    static let white35 = Color.white.opacity(0.35)
    static let white25 = Color.white.opacity(0.25)
    static let white20 = Color.white.opacity(0.2)

    // Camera controls — matches EventDetailCameraControlsRow / GalleryButton (RN).
    static let cameraControlOverlay = Color(red: 34 / 255, green: 34 / 255, blue: 34 / 255).opacity(0.5)
    static let shutterActive = Color(red: 169 / 255, green: 224 / 255, blue: 36 / 255)

    // Upload toasts
    static let uploadToastBackground = Color(red: 0.165, green: 0.165, blue: 0.165).opacity(0.94)
    static let uploadToastIconBackground = Color.black.opacity(0.35)
    static let uploadProgressTrack = Color.black.opacity(0.45)
    static let uploadSuccessBackground = Color(red: 0.29, green: 0.34, blue: 0.11)
    static let uploadSuccessIconBackground = Color.black.opacity(0.22)
  }

  struct UploadToastMetrics {
    static let cornerRadius: CGFloat = 20
    static let horizontalPadding: CGFloat = 12
    static let trailingPadding: CGFloat = 14
    static let verticalPadding: CGFloat = 10
    static let contentSpacing: CGFloat = 12
    static let iconTileSize: CGFloat = 40
    static let iconTileRadius: CGFloat = 10
    static let iconGlyphSize: CGFloat = 22
    static let progressSize: CGFloat = 44
    static let progressLineWidth: CGFloat = 3
    static let overlayHorizontalInset: CGFloat = 16
    static let overlayTopSpacing: CGFloat = 8
  }

  struct CameraMetrics {
    static let previewCornerRadius: CGFloat = 28
    static var previewShape: RoundedRectangle {
      RoundedRectangle(cornerRadius: previewCornerRadius, style: .continuous)
    }
    static let controlSize: CGFloat = 56
    static let controlIconSize: CGFloat = 28
    static let galleryIconSize: CGFloat = 24
    static let shutterOuterSize: CGFloat = 74
    static let shutterInnerSize: CGFloat = 64
    static let shutterBorderWidth: CGFloat = 2
    static let controlsHorizontalInset: CGFloat = 20
    static let controlsBottomInset: CGFloat = 18
    static let galleryTopPadding: CGFloat = 20
    static let galleryLeadingPadding: CGFloat = 20
    static let controlIconMutedOpacity: CGFloat = 0.7
    static let controlDisabledOpacity: CGFloat = 0.55
  }

  struct PreviewMetrics {
    static let headerTopPadding: CGFloat = 18
    static let headerHorizontalPadding: CGFloat = 18
    static let closeButtonSize: CGFloat = 44
    static let closeIconSize: CGFloat = 20
    static let footerHorizontalPadding: CGFloat = 20
    static let footerTopPadding: CGFloat = 20
    static let footerBottomPadding: CGFloat = 20
    static let uploadButtonHeight: CGFloat = 48
    static let uploadButtonMinWidth: CGFloat = 147
    static let uploadButtonCornerRadius: CGFloat = 16
    static let uploadButtonHorizontalPadding: CGFloat = 16
    static let uploadArrowSize: CGFloat = 15
    static let topGradientHeight: CGFloat = 112
    static let thumbnailSize: CGFloat = 48
    static let thumbnailCornerRadius: CGFloat = 8
    static let thumbnailSpacing: CGFloat = 8
    static let thumbnailStripLeading: CGFloat = 20
    static let thumbnailStripBottom: CGFloat = 16
    static let thumbnailBorderWidth: CGFloat = 1.5
    static let thumbnailOverlayOpacity: Double = 0.45
    static let thumbnailTrashSize: CGFloat = 22
    static let thumbnailStripFadeHeight: CGFloat = 88
  }

  struct EventDetailMetrics {
    static let heroHeight: CGFloat = 260
    static let avatarSize: CGFloat = 100
    static let avatarBorder: CGFloat = 4
    static let contentInset: CGFloat = 20
    static let tabGap: CGFloat = 12
    static let tabHorizontalPadding: CGFloat = 14
    static let tabVerticalPadding: CGFloat = 10
    static let tabsBottom: CGFloat = 24
    static let profileButtonSize: CGFloat = 48
    static let profileIconSize: CGFloat = 20
    static let profileTopPadding: CGFloat = 8
    static let profileTrailing: CGFloat = 16
    static let fabSize: CGFloat = 72
    static let fabIconSize: CGFloat = 20
    static let fabTrailing: CGFloat = 20
    static let fabTooltipGap: CGFloat = 12
    static let albumGap: CGFloat = 8
    static let albumOverlayPadding: CGFloat = 8
    static let albumAuthorAvatar: CGFloat = 24
    static let albumHeartSize: CGFloat = 16
    static let albumAuthorNameSize: CGFloat = 12
    static let albumPhotoAvatar: CGFloat = 40
    static let albumPhotoHeart: CGFloat = 22
    static let albumPhotoClose: CGFloat = 48
    static let albumPhotoCloseIcon: CGFloat = 20
    static let challengeCardRadius: CGFloat = 8
    static let challengeRowGap: CGFloat = 24
    static let challengeCaretIconWidth: CGFloat = 14
    static let challengeCaretIconHeight: CGFloat = 25
    static let promoRadius: CGFloat = 24
    static let promoBottom: CGFloat = 20
    static let challengeIconWidth: CGFloat = 20
    static let challengeIconHeight: CGFloat = 20
  }

  struct LandingMetrics {
    static let horizontalInset: CGFloat = 24
    static let heroHeight: CGFloat = 321
    static let fieldToButton: CGFloat = 16
    static let itemSpacing: CGFloat = 49
  }

  /// Figma banner export is 371×212pt at 1x. Layout is authored in that space and scaled to width.
  struct PromoBannerMetrics {
    static let figmaWidth: CGFloat = 371
    static let figmaHeight: CGFloat = 212
    static let fill = Color(red: 111 / 255, green: 51 / 255, blue: 232 / 255)

    static let copyLeading: CGFloat = 16
    static let copyTop: CGFloat = 42
    static let copyMaxWidth: CGFloat = 185
    static let copyButtonSpacing: CGFloat = 25
    static let bodySize: CGFloat = 16
    static let bodyLineSpacing: CGFloat = 12

    static let buttonWidth: CGFloat = 128
    static let buttonHeight: CGFloat = 48
    static let buttonCornerRadius: CGFloat = 16
    static let buttonFontSize: CGFloat = 14
    static let buttonArrowSize: CGFloat = 12
    static let buttonIconSpacing: CGFloat = 8

    static let unionSize = CGSize(width: 97, height: 123)
    static let unionOrigin = CGPoint(x: 0, y: 3)
    static let subtractSize = CGSize(width: 89, height: 80)
    static let subtractOrigin = CGPoint(x: 211, y: 0)
    static let photoSize = CGSize(width: 168, height: 174)
    static let photoOrigin = CGPoint(x: 203, y: 32)
    static let likesSize = CGSize(width: 45, height: 31)
    static let likesOrigin = CGPoint(x: 310, y: 46)
    static let partySize = CGSize(width: 78, height: 60)
    static let partyOrigin = CGPoint(x: 198, y: 152)
    static let loveSize = CGSize(width: 50, height: 43)
    static let loveOrigin = CGPoint(x: 321, y: 0)
  }

  struct DownloadMetrics {
    static let background = Color(red: 31 / 255, green: 31 / 255, blue: 31 / 255)
    static let logoCream = Color(red: 255 / 255, green: 254 / 255, blue: 231 / 255)
    static let ctaFill = Color(red: 197 / 255, green: 255 / 255, blue: 40 / 255)
    static let featureIconFill = Color(red: 111 / 255, green: 51 / 255, blue: 232 / 255)

    static let horizontalInset: CGFloat = 24
    static let featureLeading: CGFloat = 48
    static let featureIconSize: CGFloat = 48
    static let featureIconGlyph: CGFloat = 18
    static let featureIconTextGap: CGFloat = 20
    static let featureRowGap: CGFloat = 28
    static let featureTextWidth: CGFloat = 220
    static let ctaHeight: CGFloat = 58
    static let ctaCornerRadius: CGFloat = 16
    static let collageHeight: CGFloat = 348
    static let photoWidth: CGFloat = 318.72
    static let photoHeight: CGFloat = 245.2
    static let likeWidth: CGFloat = 50
    static let likeTopPadding: CGFloat = 28
    static let likeTrailingPadding: CGFloat = 36
    static let blobWidth: CGFloat = 82
    static let sparkleWidth: CGFloat = 62
    static let challengeListWidth: CGFloat = 214
    static let circlesIconWidth: CGFloat = 88
    static let logoHeight: CGFloat = 43
    static let titleSize: CGFloat = 16
    static let backIconSize: CGFloat = 22
    static let backButtonSize: CGFloat = 44
    static let headerHeight: CGFloat = 44
  }

  struct ButtonMetrics {
    static let controlSize: CGFloat = 56
    static let iconSize: CGFloat = 24
  }

  struct FloatingButtonMetrics {
    static let fabSize: CGFloat = 72
    static let fabIconSize: CGFloat = 20
  }

  struct CloseButtonMetrics {
    static let size: CGFloat = 48
    static let iconSize: CGFloat = 20
  }

  struct TextFieldMetrics {
    static let minHeight: CGFloat = 48
    static let cornerRadius: CGFloat = 8
    static let horizontalPadding: CGFloat = 16
    static let verticalPadding: CGFloat = 12
    static let lineSpacing: CGFloat = 8
  }

  struct TooltipMetrics {
    static let cornerRadius: CGFloat = 4
    static let horizontalPadding: CGFloat = 16
    static let verticalPadding: CGFloat = 12
    static let caretIconSize: CGFloat = 12
  }

  struct Typography {
    static let plusJakartaSansRegular = "PlusJakartaSans-Regular"
    static let plusJakartaSansMedium = "PlusJakartaSans-Medium"
    static let plusJakartaSansSemiBold = "PlusJakartaSans-SemiBold"
    static let plusJakartaSansBold = "PlusJakartaSans-Bold"
    static let signikaRegular = "Signika-Regular"
    static let signikaLight = "Signika-Light"
    static let signikaBold = "Signika-Bold"
    static let signikaSemiBold = "Signika-SemiBold"

    static func largeTitle() -> Font {
      .custom(plusJakartaSansMedium, size: 28)
    }

    static func signikaBold(_ size: CGFloat) -> Font {
      .custom(signikaBold, size: size)
    }

    static func signikaSemiBold(_ size: CGFloat) -> Font {
      .custom(signikaSemiBold, size: size)
    }

    static func signikaLight(_ size: CGFloat) -> Font {
      .custom(signikaLight, size: size)
    }

    static func signikaRegular(_ size: CGFloat) -> Font {
      .custom(signikaRegular, size: size)
    }

    static func medium(_ size: CGFloat) -> Font {
      .custom(plusJakartaSansMedium, size: size)
    }

    static func bold(_ size: CGFloat) -> Font {
      .custom(plusJakartaSansBold, size: size)
    }

    static func semiBold(_ size: CGFloat) -> Font {
      .custom(plusJakartaSansSemiBold, size: size)
    }
  }
}
