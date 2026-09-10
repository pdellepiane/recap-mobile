import SwiftUI

struct CameraControlsRow: View {
  let isFlashOn: Bool
  let isFlashAvailable: Bool
  let isCameraReady: Bool
  let isCapturing: Bool

  let onToggleFlash: () -> Void
  let onToggleFacing: () -> Void
  let onCapture: () -> Void

  var body: some View {
    HStack(alignment: .center, spacing: 0) {
      AppButtonIcon(imageName: "flash-icon", action: onToggleFlash, size: AppTheme.CameraMetrics.controlSize, iconSize: AppTheme.CameraMetrics.controlIconSize, backgroundColor: AppTheme.Colors.cameraControlOverlay, accessibilityLabel: ClipStrings.flash, trackingEvent: ClipAnalyticsEvents.toggleCameraFlash, trackingWhat: "flash_toggle", trackingWhy: "camera_setting")
      .disabled(!isFlashAvailable)
      .opacity(isFlashAvailable ? 1 : AppTheme.CameraMetrics.controlIconMutedOpacity)
      
      Spacer(minLength: 0)
      
      shutterButton
      
      Spacer(minLength: 0)
      
      AppButtonIcon(imageName: "switch-icon", action: onToggleFacing, size: AppTheme.CameraMetrics.controlSize, iconSize: AppTheme.CameraMetrics.controlIconSize, backgroundColor: AppTheme.Colors.cameraControlOverlay, accessibilityLabel: ClipStrings.switchCamera, trackingEvent: ClipAnalyticsEvents.toggleCameraFacing, trackingWhat: "camera_facing_toggle", trackingWhy: "camera_setting")
    }
    .padding(.horizontal, AppTheme.CameraMetrics.controlsHorizontalInset)
  }

  private var shutterButton: some View {
    Button(action: {
      ClipMixpanelClient.shared.trackEvent(
        ClipAnalyticsEvents.tapCameraCapture,
        what: "clip_shutter",
        why: "camera_capture"
      )
      onCapture()
    }) {
      ZStack {
        Circle()
          .stroke(AppTheme.Colors.shutterActive, lineWidth: AppTheme.CameraMetrics.shutterBorderWidth)
          .frame(
            width: AppTheme.CameraMetrics.shutterOuterSize,
            height: AppTheme.CameraMetrics.shutterOuterSize
          )

        Circle()
          .fill(AppTheme.Colors.shutterActive)
          .frame(
            width: AppTheme.CameraMetrics.shutterInnerSize,
            height: AppTheme.CameraMetrics.shutterInnerSize
          )
      }
      .shadow(color: .black.opacity(0.28), radius: 8, x: 0, y: 4)
    }
    .buttonStyle(AppButtonPressedStyle())
    .disabled(!isCameraReady || isCapturing)
    .opacity((!isCameraReady || isCapturing) ? AppTheme.CameraMetrics.controlDisabledOpacity : 1)
  }
}
