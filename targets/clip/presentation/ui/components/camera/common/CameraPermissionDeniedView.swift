import SwiftUI

struct CameraPermissionDeniedView: View {
  var body: some View {
    VStack(spacing: 20) {
      Text(ClipStrings.cameraPermission)
        .multilineTextAlignment(.center)
        .foregroundStyle(AppTheme.Colors.white85)
        .padding()

      AppButton(
        text: ClipStrings.openSettings,
        action: {
          if let url = URL(string: UIApplication.openSettingsURLString) {
            UIApplication.shared.open(url)
          }
        }
      )
      .padding(.horizontal, 24)
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(Color.black)
  }
}
