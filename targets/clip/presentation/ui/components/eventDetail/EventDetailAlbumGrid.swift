import SwiftUI
import UIKit

struct EventDetailAlbumGrid: View {
  let photos: [ClipPhoto]
  var isLoading: Bool = false
  var onPhotoPress: (ClipPhoto) -> Void = { _ in }
  var onLikePress: (ClipPhoto) -> Void = { _ in }

  private var contentW: CGFloat {
    UIScreen.main.bounds.width - AppTheme.EventDetailMetrics.contentInset * 2
  }

  private var colW: CGFloat {
    (contentW - ClipAlbumLayout.colGap) / 2
  }

  private var heroStackLayout: ClipHeroStackLayout {
    ClipAlbumLayout.computeHeroStackLayout(colWidth: colW)
  }

  private var layoutBlocks: [ClipAlbumLayoutBlock] {
    ClipAlbumLayout.buildBlocks(photos)
  }

  var body: some View {
    VStack(alignment: .leading, spacing: 16) {
      Text(ClipStrings.albumTitle(count: photos.count))
        .font(AppTheme.Typography.signikaSemiBold(16))
        .lineSpacing(8)
        .foregroundColor(AppTheme.Colors.textPrimary)

      if isLoading && photos.isEmpty {
        ProgressView()
          .progressViewStyle(.circular)
          .tint(AppTheme.Colors.accentPrimary)
          .frame(maxWidth: .infinity)
          .padding(.vertical, 32)
      } else if photos.isEmpty {
        Text(ClipStrings.albumEmpty)
          .font(AppTheme.Typography.signikaLight(15))
          .foregroundColor(AppTheme.Colors.textSecondary)
      } else {
        ForEach(Array(layoutBlocks.enumerated()), id: \.element.id) { index, block in
          EventDetailAlbumLayoutBlock(
            block: block,
            contentW: contentW,
            colW: colW,
            heroStackLayout: heroStackLayout,
            isLastBlock: index == layoutBlocks.count - 1,
            onPhotoPress: onPhotoPress,
            onLikePress: onLikePress
          )
        }
      }
    }
  }
}
