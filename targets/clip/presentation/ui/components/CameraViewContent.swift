import SwiftUI

struct CameraViewContent: View {
  @EnvironmentObject private var uiState: ClipUIStateViewModel
  let camera: CameraViewModel
  let cameraViewArea: AnyView
  let eventTitle: String
  let onClose: () -> Void

  @Binding var isFlashOn: Bool
  let onOpenGallery: () -> Void
  let onPhotoCaptured: (UIImage) -> Void

  var body: some View {
    ZStack {
      AppTheme.Colors.backgroundPrimary
        .ignoresSafeArea()

      VStack(spacing: 0) {
        ZStack(alignment: .top) {
          cameraViewArea

          VStack(spacing: 0) {
            CameraViewHeader(
              title: eventTitle,
              onClose: onClose
            )

            Spacer(minLength: 0)
              .allowsHitTesting(false)

            CameraControlsRow(
              isFlashOn: isFlashOn,
              isFlashAvailable: camera.currentPosition == .back,
              isCameraReady: camera.canCapture,
              isCapturing: false,
              onToggleFlash: {
                isFlashOn.toggle()
                camera.setFlash(enabled: isFlashOn)
              },
              onToggleFacing: {
                camera.toggleCamera()
                if camera.currentPosition == .front {
                  isFlashOn = false
                  camera.setFlash(enabled: false)
                }
              },
              onCapture: {
                Task {
                  if let failure = await camera.captureAndSave() {
                    ClipPhotoDebug.report(
                      what: "clip_photo_capture",
                      why: failure.rawValue,
                      errorKind: failure.rawValue,
                      extras: [
                        "error_detail": camera.captureFailureDetail,
                        "permission": Int(camera.permission.rawValue),
                        "hardware_available": camera.hardwareAvailable,
                      ]
                    )
                    uiState.showToast(ClipStrings.photoCaptureError)
                  } else if let image = camera.lastCapturedImage {
                    onPhotoCaptured(image)
                  }
                }
              }
            )
            .padding(.bottom, AppTheme.CameraMetrics.controlsBottomInset)
          }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .clipShape(AppTheme.CameraMetrics.previewShape)

        CameraViewFooter(
          lastCapturedImage: camera.lastCapturedImage,
          onGalleryTap: onOpenGallery
        )
      }
    }
    .task {
      await camera.start()
    }
    .onDisappear {
      camera.stop()
    }
  }
}
