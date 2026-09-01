import Foundation

enum ClipPhotoUploadToastState: Equatable {
  case none
  case uploading(progress: Int)
  case published
}
