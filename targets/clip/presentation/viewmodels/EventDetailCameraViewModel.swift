import Foundation
import Combine
import UIKit

@MainActor
final class EventDetailCameraViewModel: ObservableObject {
  @Published var photoUploadToast: ClipPhotoUploadToastState = .none

  private let repository: any ClipEventRepository
  private let event: ClipEvent
  private let guestSession: ClipGuestSession?
  private var photoUploadTask: Task<Void, Never>?

  var onUpdateSessionToast: ((ClipPhotoUploadToastState) -> Void)?
  var onUploadComplete: (() -> Void)?
  var onUploadError: ((String) -> Void)?

  init(
    repository: any ClipEventRepository,
    event: ClipEvent,
    guestSession: ClipGuestSession?
  ) {
    self.repository = repository
    self.event = event
    self.guestSession = guestSession
  }

  func uploadPhotos(_ images: [UIImage]) {
    guard !images.isEmpty else { return }
    photoUploadTask?.cancel()
    photoUploadTask = Task {
      let guestName = guestSession?.name ?? ClipStrings.photoLabel
      updateToast(.uploading(progress: 0))

      let total = max(images.count, 1)
      var uploaded = 0
      for (index, image) in images.enumerated() {
        if Task.isCancelled { return }
        guard let data = image.jpegData(compressionQuality: 0.85) else { continue }
        do {
          _ = try await repository.uploadEventMedia(
            eventId: event.id,
            jpegData: data,
            fileName: "photo-\(index + 1).jpg",
            guestName: guestName
          )
          uploaded += 1
        } catch {
          updateToast(.none)
          onUploadError?(ClipStrings.photoUploadError)
          return
        }
        updateToast(.uploading(progress: Int(Double(index + 1) / Double(total) * 100)))
      }

      if uploaded == 0 {
        updateToast(.none)
        onUploadError?(ClipStrings.photoUploadError)
        return
      }

      updateToast(.published)
      try? await Task.sleep(nanoseconds: 2_500_000_000)
      if Task.isCancelled { return }
      updateToast(.none)
      onUploadComplete?()
    }
  }

  func cancelPhotoUpload() {
    photoUploadTask?.cancel()
    photoUploadTask = nil
    updateToast(.none)
  }

  private func updateToast(_ state: ClipPhotoUploadToastState) {
    photoUploadToast = state
    onUpdateSessionToast?(state)
  }

  var photoUploadToastIdentity: String {
    switch photoUploadToast {
    case .none: return "none"
    case .uploading: return "uploading"
    case .published: return "published"
    }
  }
}
