import Foundation
import UIKit

struct ClipHeroStackLayout {
  let leftHeight: CGFloat
  let rightTileHeight: CGFloat
}

enum ClipAlbumLayoutBlock: Identifiable {
  case single(ClipPhoto)
  case pair(ClipPhoto, ClipPhoto)
  case hero(photos: [ClipPhoto], mirrored: Bool)

  var id: String {
    photos.map(\.id).joined(separator: "-")
  }

  var photos: [ClipPhoto] {
    switch self {
    case .single(let photo):
      return [photo]
    case .pair(let a, let b):
      return [a, b]
    case .hero(let photos, _):
      return photos
    }
  }
}

enum ClipAlbumLayout {
  static let colGap: CGFloat = 8
  static let figmaHeroColWidth: CGFloat = 163.5
  static let figmaHeroLeftHeight: CGFloat = 242

  static func roundLayout(_ value: CGFloat) -> CGFloat {
    let scale = UIScreen.main.scale
    return (value * scale).rounded() / scale
  }

  static func computeHeroStackLayout(colWidth: CGFloat) -> ClipHeroStackLayout {
    let scale = colWidth / figmaHeroColWidth
    let leftHeight = roundLayout(figmaHeroLeftHeight * scale)
    return ClipHeroStackLayout(
      leftHeight: leftHeight,
      rightTileHeight: roundLayout((leftHeight - colGap) / 2)
    )
  }

  /// Groups photos: hero (3) while possible, then pair (2) or single (1).
  /// Each hero block alternates normal (large left) vs mirrored (large right).
  static func buildBlocks(_ photos: [ClipPhoto]) -> [ClipAlbumLayoutBlock] {
    var blocks: [ClipAlbumLayoutBlock] = []
    var index = 0
    var heroBlockIndex = 0

    while index < photos.count {
      let remaining = photos.count - index
      if remaining >= 3 {
        blocks.append(
          .hero(
            photos: [photos[index], photos[index + 1], photos[index + 2]],
            mirrored: heroBlockIndex % 2 == 1
          )
        )
        index += 3
        heroBlockIndex += 1
        continue
      }
      if remaining == 2 {
        blocks.append(.pair(photos[index], photos[index + 1]))
        index += 2
        continue
      }
      blocks.append(.single(photos[index]))
      index += 1
    }

    return blocks
  }
}
