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
      let httpAuthenticated = await ClipHTTPClient.shared.hasAccessToken()
      updateToast(.uploading(progress: 0))

      var uploaded = 0
      for (index, image) in images.enumerated() {
        if Task.isCancelled { return }
        guard let data = image.jpegData(compressionQuality: 0.85) else {
          ClipPhotoDebug.report(
            what: "clip_photo_upload",
            why: "jpeg_encode_failed",
            errorKind: "jpeg_encode",
            extras: baseExtras(
              photoIndex: index + 1,
              photoCount: images.count,
              httpAuthenticated: httpAuthenticated
            )
          )
          continue
        }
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
          reportFailure(
            userMessage: ClipStrings.photoUploadError,
            why: "api_failed",
            errorKind: "api",
            error: error,
            photoIndex: index + 1,
            photoCount: images.count,
            httpAuthenticated: httpAuthenticated,
            extra: ["jpeg_bytes": data.count]
          )
          return
        }
      }

      if uploaded == 0 {
        updateToast(.none)
        reportFailure(
          userMessage: ClipStrings.photoEncodeError,
          why: "jpeg_encode_failed_all",
          errorKind: "jpeg_encode",
          error: nil,
          photoIndex: 0,
          photoCount: images.count,
          httpAuthenticated: httpAuthenticated
        )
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

  private func reportFailure(
    userMessage: String,
    why: String,
    errorKind: String,
    error: Error?,
    photoIndex: Int,
    photoCount: Int,
    httpAuthenticated: Bool,
    extra: [String: Any] = [:]
  ) {
    var extras = baseExtras(
      photoIndex: photoIndex,
      photoCount: photoCount,
      httpAuthenticated: httpAuthenticated
    )
    extra.forEach { extras[$0.key] = $0.value }
    ClipPhotoDebug.report(
      what: "clip_photo_upload",
      why: why,
      errorKind: errorKind,
      extras: extras,
      error: error
    )
    onUploadError?(userMessage)
  }

  private func baseExtras(
    photoIndex: Int,
    photoCount: Int,
    httpAuthenticated: Bool
  ) -> [String: Any] {
    [
      "event_id": event.id,
      "photo_index": photoIndex,
      "photo_count": photoCount,
      "has_guest_session": guestSession != nil,
      "http_authenticated": httpAuthenticated,
    ]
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
