import AVFoundation
import SwiftUI
import UIKit

enum CameraLens {
  case ultraWide
  case wide
  case telephoto

  var deviceType: AVCaptureDevice.DeviceType {
    switch self {
    case .ultraWide:
      return .builtInUltraWideCamera
    case .wide:
      return .builtInWideAngleCamera
    case .telephoto:
      return .builtInTelephotoCamera
    }
  }

  var label: String {
    switch self {
    case .ultraWide:
      return "0.5x"
    case .wide:
      return "1x"
    case .telephoto:
      return "2x"
    }
  }
}

enum ClipCameraCaptureFailure: String {
  case notReady = "not_ready"
  case avError = "av_error"
  case emptyImage = "empty_image"
}

@MainActor
final class CameraViewModel: NSObject, ObservableObject {
  @Published var permission: AVAuthorizationStatus = .notDetermined
  @Published var hardwareAvailable = false
  @Published var currentPosition: AVCaptureDevice.Position = .back
  @Published var currentLens: CameraLens = .wide
  @Published var availableLenses: [CameraLens] = []
  @Published var lastCapturedImage: UIImage?
  let session = AVCaptureSession()
  private let output = AVCapturePhotoOutput()
  private var continuation: CheckedContinuation<UIImage?, Never>?
  private var currentInput: AVCaptureDeviceInput?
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

  private var lastCaptureError: String?

  func capturePhoto() async -> UIImage? {
    lastCaptureError = nil
    guard canCapture else {
      lastCaptureError = permission != .authorized ? "permission_\(permission.rawValue)" : "hardware_unavailable"
      return nil
    }
    return await withCheckedContinuation { cont in
      continuation = cont
      let settings = AVCapturePhotoSettings()
      output.capturePhoto(with: settings, delegate: self)
    }
  }

  func captureAndSave() async -> ClipCameraCaptureFailure? {
    guard let image = await capturePhoto() else {
      switch lastCaptureError {
      case "hardware_unavailable":
        return .notReady
      case let value? where value.hasPrefix("permission_"):
        return .notReady
      case "empty_image":
        return .emptyImage
      default:
        return .avError
      }
    }
    lastCapturedImage = image
    return nil
  }

  var captureFailureDetail: String {
    lastCaptureError ?? "unknown"
  }

  func toggleCamera() {
    let newPosition: AVCaptureDevice.Position = currentPosition == .back ? .front : .back
    currentPosition = newPosition
    detectAvailableLenses()
    reconfigureCamera(for: newPosition, lens: currentLens)
  }

  func setFlash(enabled: Bool) {
    guard let device = AVCaptureDevice.default(currentLens.deviceType, for: .video, position: currentPosition) else { return }
    if device.hasTorch {
      do {
        try device.lockForConfiguration()
        device.torchMode = enabled ? .on : .off
        device.unlockForConfiguration()
      } catch {
        print("Error setting torch: \(error)")
      }
    }
  }

  func setLens(_ lens: CameraLens) {
    guard availableLenses.contains(lens) else { return }
    currentLens = lens
    reconfigureCamera(for: currentPosition, lens: lens)
  }

  private func detectAvailableLenses() {
    var lenses: [CameraLens] = []

    let allLenses: [CameraLens] = [.ultraWide, .wide, .telephoto]
    for lens in allLenses {
      if AVCaptureDevice.default(lens.deviceType, for: .video, position: currentPosition) != nil {
        lenses.append(lens)
      }
    }

    availableLenses = lenses
    if !lenses.contains(currentLens) {
      currentLens = lenses.first ?? .wide
    }
  }

  private func reconfigureCamera(for position: AVCaptureDevice.Position, lens: CameraLens) {
    guard let currentInput = currentInput else { return }
    session.beginConfiguration()
    session.removeInput(currentInput)

    guard
      let device = AVCaptureDevice.default(lens.deviceType, for: .video, position: position),
      let newInput = try? AVCaptureDeviceInput(device: device),
      session.canAddInput(newInput)
    else {
      session.commitConfiguration()
      return
    }

    session.addInput(newInput)
    session.commitConfiguration()
    self.currentInput = newInput
  }

  private var didConfigure = false
  private func configureIfNeeded() {
    guard !didConfigure else { return }
    didConfigure = true
    session.beginConfiguration()
    session.sessionPreset = .photo

    detectAvailableLenses()

    guard
      let device = AVCaptureDevice.default(currentLens.deviceType, for: .video, position: currentPosition),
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
    currentInput = input
    hardwareAvailable = true
  }
}

extension CameraViewModel: AVCapturePhotoCaptureDelegate {
  nonisolated func photoOutput(
    _ output: AVCapturePhotoOutput,
    didFinishProcessingPhoto photo: AVCapturePhoto,
    error: Error?
  ) {
    if let error {
      Task { @MainActor in
        lastCaptureError = error.localizedDescription
        continuation?.resume(returning: nil)
        continuation = nil
      }
      return
    }
    let image = photo.fileDataRepresentation().flatMap { UIImage(data: $0) }
    Task { @MainActor in
      if image == nil {
        lastCaptureError = "empty_image"
      }
      continuation?.resume(returning: image)
      continuation = nil
    }
  }
}

struct CameraPreview: UIViewRepresentable {
  let session: AVCaptureSession

  func makeUIView(context: Context) -> PreviewView {
    let view = PreviewView()
    view.isUserInteractionEnabled = false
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
