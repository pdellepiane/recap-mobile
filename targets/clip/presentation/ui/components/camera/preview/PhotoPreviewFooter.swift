import SwiftUI

struct PhotoPreviewFooter: View {
  let onAddPhotos: () -> Void
  let onUpload: () -> Void

  var body: some View {
    HStack(alignment: .center, spacing: 0) {
      AppButtonIcon(imageName: "add-more-photos", action: onAddPhotos, accessibilityLabel: ClipStrings.addMorePhotos)

      Spacer(minLength: 0)

      AppButton(
        text: ClipStrings.uploadPhoto,
        action: onUpload,
        suffixAssetIcon: "go-to-right-icon",
        variant: .small
      )
    }
    .padding(.horizontal, AppTheme.PreviewMetrics.footerHorizontalPadding)
    .padding(.top, AppTheme.PreviewMetrics.footerTopPadding)
    .padding(.bottom, AppTheme.PreviewMetrics.footerBottomPadding)
  }
}
