import SwiftUI
import UIKit

struct PhotoPreviewThumbnailStrip: View {
  let photos: [ClipCapturedPhoto]
  let selectedPhotoId: UUID
  let onSelect: (UUID) -> Void
  let onDelete: (UUID) -> Void

  var body: some View {
    GeometryReader { geometry in
      ScrollViewReader { proxy in
        ScrollView(.horizontal, showsIndicators: false) {
          HStack(spacing: AppTheme.PreviewMetrics.thumbnailSpacing) {
            ForEach(photos) { photo in
              PhotoPreviewThumbnail(
                image: photo.image,
                isSelected: photo.id == selectedPhotoId,
                onSelect: { onSelect(photo.id) },
                onDelete: { onDelete(photo.id) }
              )
              .id(photo.id)
            }
          }
          .padding(.horizontal, AppTheme.PreviewMetrics.thumbnailStripLeading)
          .padding(.bottom, AppTheme.PreviewMetrics.thumbnailStripBottom)
          .frame(minWidth: geometry.size.width, alignment: .center)
        }
        .onAppear {
          proxy.scrollTo(selectedPhotoId, anchor: .center)
        }
        .onChange(of: selectedPhotoId) { photoId in
          withAnimation(.easeInOut(duration: 0.22)) {
            proxy.scrollTo(photoId, anchor: .center)
          }
        }
      }
    }
    .frame(height: AppTheme.PreviewMetrics.thumbnailSize + AppTheme.PreviewMetrics.thumbnailStripBottom)
  }
}

private struct PhotoPreviewThumbnail: View {
  let image: UIImage
  let isSelected: Bool
  let onSelect: () -> Void
  let onDelete: () -> Void

  var body: some View {
    let shape = RoundedRectangle(
      cornerRadius: AppTheme.PreviewMetrics.thumbnailCornerRadius,
      style: .continuous
    )
    let size = AppTheme.PreviewMetrics.thumbnailSize

    Button(action: { isSelected ? onDelete() : onSelect() }) {
      ZStack {
        Image(uiImage: image)
          .resizable()
          .scaledToFill()
          .frame(width: size, height: size)
          .clipped()

        if isSelected {
          Color.black.opacity(AppTheme.PreviewMetrics.thumbnailOverlayOpacity)

          Image("remove-icon")
            .renderingMode(.template)
            .resizable()
            .scaledToFit()
            .foregroundColor(AppTheme.Colors.textPrimary)
            .frame(
              width: AppTheme.PreviewMetrics.thumbnailTrashSize,
              height: AppTheme.PreviewMetrics.thumbnailTrashSize
            )
        }
      }
      .frame(width: size, height: size)
      .clipShape(shape)
      .overlay(
        shape.stroke(
          isSelected ? AppTheme.Colors.textPrimary : Color.clear,
          lineWidth: AppTheme.PreviewMetrics.thumbnailBorderWidth
        )
      )
    }
    .buttonStyle(AppButtonPressedStyle())
    .accessibilityLabel(isSelected ? ClipStrings.deletePhoto : ClipStrings.previewPhoto)
  }
}
