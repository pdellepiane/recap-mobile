import SwiftUI
import UIKit
import PhotosUI

struct CameraScreen: View {
  @EnvironmentObject private var session: ClipSessionViewModel
  @EnvironmentObject private var uiState: ClipUIStateViewModel
  @StateObject private var camera = CameraViewModel()
  @State private var isFlashOn = false
  @State private var photos: [ClipCapturedPhoto] = []
  @State private var selectedPhotoId: UUID?
  @State private var showPhotoPicker = false
  @State private var pickerItems: [PhotosPickerItem] = []

  private var selectedPhoto: ClipCapturedPhoto? {
    photos.first { $0.id == selectedPhotoId } ?? photos.first
  }

  var body: some View {
    Group {
      if let selectedPhoto {
        PhotoPreviewContent(
          photos: photos,
          selectedPhotoId: selectedPhoto.id,
          eventTitle: session.event?.title ?? ClipStrings.cameraTitle,
          onSelectPhoto: { selectedPhotoId = $0 },
          onDeletePhoto: deletePhoto,
          onAddPhotos: openGallery,
          onClose: discardPreview,
          onUpload: {
            let images = photos.map(\.image)
            discardPreview()
            if let event = session.event {
              let upload = EventDetailCameraViewModel(
                repository: ClipEventRepositoryImpl(),
                event: event,
                guestSession: session.guestSession
              )
              upload.onUpdateSessionToast = { state in
                uiState.photoUploadToast = state
              }
              upload.onUploadComplete = {
                session.mediaRevision += 1
                session.goToDetail()
              }
              upload.onUploadError = { error in
                uiState.showToast(error)
              }
              upload.uploadPhotos(images)
            }
          }
        )
      } else {
        CameraViewContent(
          camera: camera,
          cameraViewArea: AnyView(cameraViewArea),
          eventTitle: session.event?.title ?? ClipStrings.cameraTitle,
          onClose: session.goToDetail,
          isFlashOn: $isFlashOn,
          onOpenGallery: openGallery,
          onPhotoCaptured: { image in
            startPreview(with: [image])
          }
        )
      }
    }
    .photosPicker(
      isPresented: $showPhotoPicker,
      selection: $pickerItems,
      matching: .images
    )
    .onChange(of: pickerItems) { newItems in
      guard !newItems.isEmpty else { return }
      Task {
        let images = await Self.loadImages(from: newItems)
        await MainActor.run {
          pickerItems = []
          handlePickedImages(images)
        }
      }
    }
  }

  @ViewBuilder
  private var cameraViewArea: some View {
    Group {
      if camera.permission == .authorized, camera.hardwareAvailable {
        CameraPreview(session: camera.session)
      } else if camera.permission == .authorized {
        CameraUnavailableView()
      } else if camera.permission == .denied || camera.permission == .restricted {
        CameraPermissionDeniedView()
      } else {
        CameraLoadingView()
      }
    }
    .background(AppTheme.Colors.backgroundSecondary)
    .allowsHitTesting(false)
  }

  private func openGallery() {
    pickerItems = []
    showPhotoPicker = true
  }

  private func startPreview(with images: [UIImage]) {
    guard !images.isEmpty else { return }
    let captured = images.map { ClipCapturedPhoto(image: $0) }
    photos = captured
    selectedPhotoId = captured.first?.id
    camera.lastCapturedImage = images.last
  }

  private func addImages(_ images: [UIImage]) {
    guard !images.isEmpty else { return }
    let captured = images.map { ClipCapturedPhoto(image: $0) }
    photos.append(contentsOf: captured)
    if selectedPhotoId == nil {
      selectedPhotoId = photos.first?.id
    }
    camera.lastCapturedImage = images.last
  }

  private func handlePickedImages(_ images: [UIImage]) {
    if photos.isEmpty {
      startPreview(with: images)
    } else {
      addImages(images)
    }
  }

  private func deletePhoto(_ id: UUID) {
    photos.removeAll { $0.id == id }
    if photos.isEmpty {
      selectedPhotoId = nil
      return
    }
    if selectedPhotoId == id {
      selectedPhotoId = photos.first?.id
    }
    camera.lastCapturedImage = photos.last?.image
  }

  private func discardPreview() {
    photos = []
    selectedPhotoId = nil
  }

  private static func loadImages(from items: [PhotosPickerItem]) async -> [UIImage] {
    var images: [UIImage] = []
    images.reserveCapacity(items.count)
    for item in items {
      if let data = try? await item.loadTransferable(type: Data.self),
         let image = UIImage(data: data) {
        images.append(image)
      }
    }
    return images
  }
}
