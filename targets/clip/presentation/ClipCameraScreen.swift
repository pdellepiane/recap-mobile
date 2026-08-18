import AVFoundation
import SwiftUI
import UIKit

struct ClipCameraScreen: View {
  @EnvironmentObject private var session: ClipSessionController
  @StateObject private var camera = CameraModel()
  @State private var myPhotos: [ClipPhoto] = []
  @State private var isUploading = false

  var body: some View {
    VStack(spacing: 0) {
      HStack {
        Button {
          session.goToEvent()
        } label: {
          Image(systemName: "chevron.left")
            .foregroundStyle(.white)
            .padding(10)
        }
        Text(session.event?.title ?? ClipStrings.cameraTitle)
          .font(.headline)
          .foregroundStyle(.white)
          .lineLimit(1)
        Spacer()
      }
      .padding(.horizontal, 12)

      Group {
        if camera.permission == .authorized, camera.hardwareAvailable {
          CameraPreview(session: camera.session)
            .clipShape(RoundedRectangle(cornerRadius: 16))
            .padding(.horizontal, 12)
        } else if camera.permission == .authorized {
          Text(ClipStrings.cameraUnavailable)
            .multilineTextAlignment(.center)
            .foregroundStyle(.white.opacity(0.85))
            .padding()
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        } else if camera.permission == .denied || camera.permission == .restricted {
          VStack(spacing: 12) {
            Text(ClipStrings.cameraPermission)
              .multilineTextAlignment(.center)
              .foregroundStyle(.white.opacity(0.85))
              .padding()
            Button(ClipStrings.openSettings) {
              if let url = URL(string: UIApplication.openSettingsURLString) {
                UIApplication.shared.open(url)
              }
            }
            .buttonStyle(ClipPrimaryButtonStyle())
            .padding(.horizontal, 24)
          }
          .frame(maxWidth: .infinity, maxHeight: .infinity)
        } else {
          ProgressView().tint(.white).frame(maxWidth: .infinity, maxHeight: .infinity)
        }
      }
      .frame(maxHeight: .infinity)

      Button {
        Task { await captureAndUpload() }
      } label: {
        if isUploading {
          ProgressView().tint(.black)
        } else {
          Text(ClipStrings.addPhoto)
        }
      }
      .buttonStyle(ClipPrimaryButtonStyle())
      .disabled(isUploading || !camera.canCapture)
      .padding(16)

      if !myPhotos.isEmpty {
        Text(ClipStrings.myPhotos)
          .font(.subheadline.weight(.semibold))
          .foregroundStyle(.white.opacity(0.8))
          .frame(maxWidth: .infinity, alignment: .leading)
          .padding(.horizontal, 16)
        ScrollView(.horizontal, showsIndicators: false) {
          HStack(spacing: 8) {
            ForEach(myPhotos) { photo in
              RoundedRectangle(cornerRadius: 8)
                .fill(Color.white.opacity(0.12))
                .frame(width: 64, height: 64)
                .overlay {
                  Text(photo.approved ? "✓" : "…")
                    .foregroundStyle(.white.opacity(0.7))
                }
            }
          }
          .padding(.horizontal, 16)
          .padding(.bottom, 16)
        }
      }
    }
    .task {
      await camera.start()
      await refreshMine()
    }
    .onDisappear { camera.stop() }
  }

  private func refreshMine() async {
    guard let event = session.event, let guest = session.guestSession else { return }
    myPhotos = (try? await ClipGuestAPI.shared.listMyPhotos(eventId: event.id, session: guest)) ?? []
  }

  private func captureAndUpload() async {
    guard let event = session.event, let guest = session.guestSession else {
      session.goToEvent()
      return
    }
    isUploading = true
    defer { isUploading = false }
    do {
      guard let image = await camera.capturePhoto() else {
        session.showToast(ClipStrings.photoUploadError)
        return
      }
      _ = try await ClipGuestAPI.shared.uploadPhoto(eventId: event.id, session: guest, image: image)
      session.showToast(ClipStrings.photoUploadSuccess)
      await refreshMine()
    } catch {
      session.showToast(ClipStrings.photoUploadError)
    }
  }
}

@MainActor
final class CameraModel: NSObject, ObservableObject {
  @Published var permission: AVAuthorizationStatus = .notDetermined
  @Published var hardwareAvailable = false
  let session = AVCaptureSession()
  private let output = AVCapturePhotoOutput()
  private var continuation: CheckedContinuation<UIImage?, Never>?
  private static let sessionQueue = DispatchQueue(label: "com.sinenvolturas.recap.clip.camera")

  var canCapture: Bool { permission == .authorized && hardwareAvailable }

  func start() async {
    permission = AVCaptureDevice.authorizationStatus(for: .video)
    if permission == .notDetermined {
      let granted = await AVCaptureDevice.requestAccess(for: .video)
      permission = granted ? .authorized : .denied
    }
    guard permission == .authorized else { return }
    configureIfNeeded()
    guard hardwareAvailable else { return }
    let captureSession = session
    guard !captureSession.isRunning else { return }
    await withCheckedContinuation { (cont: CheckedContinuation<Void, Never>) in
      Self.sessionQueue.async {
        captureSession.startRunning()
        cont.resume()
      }
    }
  }

  func stop() {
    let captureSession = session
    Self.sessionQueue.async {
      if captureSession.isRunning { captureSession.stopRunning() }
    }
  }

  func capturePhoto() async -> UIImage? {
    guard canCapture else { return nil }
    return await withCheckedContinuation { cont in
      continuation = cont
      let settings = AVCapturePhotoSettings()
      output.capturePhoto(with: settings, delegate: self)
    }
  }

  private var didConfigure = false
  private func configureIfNeeded() {
    guard !didConfigure else { return }
    didConfigure = true
    session.beginConfiguration()
    session.sessionPreset = .photo
    guard
      let device = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back),
      let input = try? AVCaptureDeviceInput(device: device),
      session.canAddInput(input),
      session.canAddOutput(output)
    else {
      session.commitConfiguration()
      hardwareAvailable = false
      return
    }
    session.addInput(input)
    session.addOutput(output)
    session.commitConfiguration()
    hardwareAvailable = true
  }
}

extension CameraModel: AVCapturePhotoCaptureDelegate {
  nonisolated func photoOutput(
    _ output: AVCapturePhotoOutput,
    didFinishProcessingPhoto photo: AVCapturePhoto,
    error: Error?
  ) {
    let image = photo.fileDataRepresentation().flatMap { UIImage(data: $0) }
    Task { @MainActor in
      continuation?.resume(returning: image)
      continuation = nil
    }
  }
}

struct CameraPreview: UIViewRepresentable {
  let session: AVCaptureSession

  func makeUIView(context: Context) -> PreviewView {
    let view = PreviewView()
    view.previewLayer.session = session
    view.previewLayer.videoGravity = .resizeAspectFill
    return view
  }

  func updateUIView(_ uiView: PreviewView, context: Context) {
    uiView.previewLayer.session = session
  }

  final class PreviewView: UIView {
    override class var layerClass: AnyClass { AVCaptureVideoPreviewLayer.self }
    var previewLayer: AVCaptureVideoPreviewLayer { layer as! AVCaptureVideoPreviewLayer }
  }
}
