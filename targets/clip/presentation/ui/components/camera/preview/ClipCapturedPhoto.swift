import UIKit

struct ClipCapturedPhoto: Identifiable {
  let id: UUID
  let image: UIImage

  init(id: UUID = UUID(), image: UIImage) {
    self.id = id
    self.image = image
  }
}
