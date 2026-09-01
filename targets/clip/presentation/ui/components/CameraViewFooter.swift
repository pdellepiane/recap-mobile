import SwiftUI

struct CameraViewFooter: View {
  let lastCapturedImage: UIImage?
  let onGalleryTap: () -> Void

  var body: some View {
    HStack(alignment: .top, spacing: 0) {
      AppButtonIcon(imageName: "gallery-icon", action: onGalleryTap, accessibilityLabel: ClipStrings.gallery)
      Spacer(minLength: 0)
    }
    .padding(.top, AppTheme.PreviewMetrics.footerTopPadding)
    .padding(.horizontal, AppTheme.PreviewMetrics.footerHorizontalPadding)
    .padding(.bottom, AppTheme.PreviewMetrics.footerBottomPadding)
  }
}
