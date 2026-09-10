import SwiftUI

struct PhotoPreviewFooter: View {
  let onAddPhotos: () -> Void
  let onUpload: () -> Void

  var body: some View {
    HStack(alignment: .center, spacing: 0) {
      AppButtonIcon(imageName: "add-more-photos", action: onAddPhotos, accessibilityLabel: ClipStrings.addMorePhotos, trackingEvent: ClipAnalyticsEvents.tapAddPhoto, trackingWhat: "clip_add_photos", trackingWhy: "camera_preview")

      Spacer(minLength: 0)

      AppButton(
        text: ClipStrings.uploadPhoto,
        action: onUpload,
        suffixAssetIcon: "go-to-right-icon",
        variant: .small,
        trackingEvent: ClipAnalyticsEvents.tapSubmitChallenge,
        trackingWhat: "clip_photo_upload",
        trackingWhy: "upload_photos"
      )
    }
    .padding(.horizontal, AppTheme.PreviewMetrics.footerHorizontalPadding)
    .padding(.top, AppTheme.PreviewMetrics.footerTopPadding)
    .padding(.bottom, AppTheme.PreviewMetrics.footerBottomPadding)
  }
}
