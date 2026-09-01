import SwiftUI
import UIKit

struct PhotoPreviewContent: View {
  let photos: [ClipCapturedPhoto]
  let selectedPhotoId: UUID
  let eventTitle: String
  let onSelectPhoto: (UUID) -> Void
  let onDeletePhoto: (UUID) -> Void
  let onAddPhotos: () -> Void
  let onClose: () -> Void
  let onUpload: () -> Void

  private var selectedImage: UIImage {
    photos.first { $0.id == selectedPhotoId }?.image ?? photos[0].image
  }

  var body: some View {
    ZStack {
      AppTheme.Colors.backgroundPrimary
        .ignoresSafeArea()

      VStack(spacing: 0) {
        ZStack(alignment: .top) {
          cameraPreviewArea

          VStack(spacing: 0) {
            CameraViewHeader(
              title: eventTitle,
              onClose: onClose
            )

            Spacer(minLength: 0)
              .allowsHitTesting(false)

            if photos.count > 1 {
              PhotoPreviewThumbnailStrip(
                photos: photos,
                selectedPhotoId: selectedPhotoId,
                onSelect: onSelectPhoto,
                onDelete: onDeletePhoto
              )
            }
          }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .clipShape(AppTheme.CameraMetrics.previewShape)
        .animation(.easeInOut(duration: 0.22), value: photos.count)

        PhotoPreviewFooter(
          onAddPhotos: onAddPhotos,
          onUpload: onUpload
        )
        .layoutPriority(1)
      }
    }
  }

  @ViewBuilder
  private var cameraPreviewArea: some View {
    GeometryReader { geometry in
      Image(uiImage: selectedImage)
        .resizable()
        .scaledToFill()
        .frame(width: geometry.size.width, height: geometry.size.height)
        .clipped()
        .id(selectedPhotoId)
    }
    .background(AppTheme.Colors.backgroundSecondary)
    .overlay(alignment: .bottom) {
      if photos.count > 1 {
        LinearGradient(
          colors: [Color.black.opacity(0), Color.black.opacity(0.45)],
          startPoint: .top,
          endPoint: .bottom
        )
        .frame(height: AppTheme.PreviewMetrics.thumbnailStripFadeHeight)
        .allowsHitTesting(false)
      }
    }
  }
}
