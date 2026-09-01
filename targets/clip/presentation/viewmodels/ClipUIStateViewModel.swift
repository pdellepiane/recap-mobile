import Foundation
import Combine

@MainActor
final class ClipUIStateViewModel: ObservableObject {
  @Published var photoUploadToast: ClipPhotoUploadToastState = .none
  @Published var toastMessage: String?

  var photoUploadToastIdentity: String {
    switch photoUploadToast {
    case .none: return "none"
    case .uploading: return "uploading"
    case .published: return "published"
    }
  }

  func showToast(_ message: String) {
    toastMessage = message
    Task {
      try? await Task.sleep(nanoseconds: 2_000_000_000)
      if toastMessage == message { toastMessage = nil }
    }
  }
}
