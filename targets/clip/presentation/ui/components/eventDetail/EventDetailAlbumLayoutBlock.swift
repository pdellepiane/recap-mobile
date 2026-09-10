import SwiftUI

struct EventDetailAlbumLayoutBlock: View {
  let block: ClipAlbumLayoutBlock
  let contentW: CGFloat
  let colW: CGFloat
  let heroStackLayout: ClipHeroStackLayout
  let isLastBlock: Bool
  var onPhotoPress: (ClipPhoto) -> Void = { _ in }
  var onLikePress: (ClipPhoto) -> Void = { _ in }

  private var marginBottom: CGFloat {
    isLastBlock ? 0 : ClipAlbumLayout.colGap
  }

  var body: some View {
    switch block {
    case .single(let photo):
      tile(photo, width: contentW, height: nil, marginBottom: marginBottom)
    case .pair(let left, let right):
      HStack(alignment: .top, spacing: ClipAlbumLayout.colGap) {
        tile(left, width: colW, height: nil, marginBottom: 0)
        tile(right, width: colW, height: nil, marginBottom: 0)
      }
      .padding(.bottom, marginBottom)
    case .hero(let photos, let mirrored):
      heroBlock(photos: photos, mirrored: mirrored)
        .padding(.bottom, marginBottom)
    }
  }

  @ViewBuilder
  private func heroBlock(photos: [ClipPhoto], mirrored: Bool) -> some View {
    if photos.count >= 3 {
      heroRow(
        stackedTop: mirrored ? photos[0] : photos[1],
        stackedBottom: mirrored ? photos[1] : photos[2],
        heroPhoto: mirrored ? photos[2] : photos[0],
        mirrored: mirrored
      )
    }
  }

  private func heroRow(
    stackedTop: ClipPhoto,
    stackedBottom: ClipPhoto,
    heroPhoto: ClipPhoto,
    mirrored: Bool
  ) -> some View {
    HStack(alignment: .top, spacing: ClipAlbumLayout.colGap) {
      if mirrored {
        stackedColumn(top: stackedTop, bottom: stackedBottom)
        tile(heroPhoto, width: colW, height: heroStackLayout.leftHeight, marginBottom: 0)
      } else {
        tile(heroPhoto, width: colW, height: heroStackLayout.leftHeight, marginBottom: 0)
        stackedColumn(top: stackedTop, bottom: stackedBottom)
      }
    }
  }

  private func stackedColumn(top: ClipPhoto, bottom: ClipPhoto) -> some View {
    VStack(spacing: ClipAlbumLayout.colGap) {
      tile(top, width: colW, height: heroStackLayout.rightTileHeight, marginBottom: 0)
      tile(bottom, width: colW, height: heroStackLayout.rightTileHeight, marginBottom: 0)
    }
    .frame(width: colW)
  }

  private func tile(
    _ photo: ClipPhoto,
    width: CGFloat,
    height: CGFloat?,
    marginBottom: CGFloat
  ) -> EventDetailAlbumTile {
    EventDetailAlbumTile(
      photo: photo,
      width: width,
      height: height,
      marginBottom: marginBottom,
      onPhotoPress: { onPhotoPress(photo) },
      onLikePress: { onLikePress(photo) }
    )
  }
}
