import SwiftUI

struct PhotoUploadToastView: View {
  let state: ClipPhotoUploadToastState

  var body: some View {
    switch state {
    case .none:
      EmptyView()
    case .uploading(let progress):
      uploadingToast(progress: progress)
    case .published:
      publishedToast
    }
  }

  private func uploadingToast(progress: Int) -> some View {
    HStack(spacing: AppTheme.UploadToastMetrics.contentSpacing) {
      toastIconTile {
        Image("gallery-icon")
          .resizable()
          .scaledToFit()
          .frame(
            width: AppTheme.UploadToastMetrics.iconGlyphSize,
            height: AppTheme.UploadToastMetrics.iconGlyphSize
          )
      }

      Text(ClipStrings.photoUploading)
        .font(AppTheme.Typography.semiBold(16))
        .lineSpacing(8)
        .foregroundColor(AppTheme.Colors.textPrimary)
        .lineLimit(2)
        .frame(maxWidth: .infinity, alignment: .leading)

      CircularUploadProgressView(progress: progress)
    }
    .padding(.leading, AppTheme.UploadToastMetrics.horizontalPadding)
    .padding(.trailing, AppTheme.UploadToastMetrics.trailingPadding)
    .padding(.vertical, AppTheme.UploadToastMetrics.verticalPadding)
    .background(
      RoundedRectangle(cornerRadius: AppTheme.UploadToastMetrics.cornerRadius, style: .continuous)
        .fill(AppTheme.Colors.uploadToastBackground)
    )
  }

  private var publishedToast: some View {
    HStack(spacing: AppTheme.UploadToastMetrics.contentSpacing) {
      publishedIconTile {
        Image(systemName: "checkmark")
          .font(.system(size: 16, weight: .bold))
          .foregroundColor(AppTheme.Colors.accentPrimary)
      }

      Text(ClipStrings.photoPublished)
        .font(AppTheme.Typography.semiBold(16))
        .lineSpacing(8)
        .foregroundColor(AppTheme.Colors.textPrimary)
        .lineLimit(2)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
    .padding(.horizontal, AppTheme.UploadToastMetrics.horizontalPadding)
    .padding(.vertical, AppTheme.UploadToastMetrics.verticalPadding)
    .background(
      Capsule(style: .continuous)
        .fill(AppTheme.Colors.uploadSuccessBackground)
    )
  }

  private func toastIconTile<Content: View>(@ViewBuilder content: () -> Content) -> some View {
    content()
      .frame(
        width: AppTheme.UploadToastMetrics.iconTileSize,
        height: AppTheme.UploadToastMetrics.iconTileSize
      )
      .background(
        RoundedRectangle(cornerRadius: AppTheme.UploadToastMetrics.iconTileRadius, style: .continuous)
          .fill(AppTheme.Colors.uploadToastIconBackground)
      )
  }

  private func publishedIconTile<Content: View>(@ViewBuilder content: () -> Content) -> some View {
    content()
      .frame(
        width: AppTheme.UploadToastMetrics.iconTileSize,
        height: AppTheme.UploadToastMetrics.iconTileSize
      )
      .background(
        RoundedRectangle(cornerRadius: AppTheme.UploadToastMetrics.iconTileRadius, style: .continuous)
          .fill(AppTheme.Colors.uploadSuccessIconBackground)
      )
  }
}
