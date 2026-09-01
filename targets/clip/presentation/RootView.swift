import SwiftUI

struct RootView: View {
  @EnvironmentObject private var session: ClipSessionViewModel
  @StateObject private var uiState = ClipUIStateViewModel()

  var body: some View {
    ZStack {
      Color(red: 0.07, green: 0.07, blue: 0.07).ignoresSafeArea()

      switch session.route {
      case .event:
        EventLandingScreen()
      case .detail:
        EventDetailScreen()
      case .camera:
        CameraScreen()
          .environmentObject(uiState)
      case .download:
        DownloadAppScreen()
      }

      VStack(spacing: 12) {
        if uiState.photoUploadToast != .none {
          PhotoUploadToastView(state: uiState.photoUploadToast)
            .padding(.horizontal, AppTheme.UploadToastMetrics.overlayHorizontalInset)
            .padding(.top, AppTheme.UploadToastMetrics.overlayTopSpacing)
            .transition(.asymmetric(
              insertion: .move(edge: .top).combined(with: .opacity),
              removal: .opacity
            ))
            .id(uiState.photoUploadToastIdentity)
        }

        Spacer(minLength: 0)

        if let toastMessage = uiState.toastMessage {
          Text(toastMessage)
            .font(AppTheme.Typography.medium(14))
            .foregroundColor(AppTheme.Colors.textPrimary)
            .multilineTextAlignment(.center)
            .padding(.horizontal, 16)
            .padding(.vertical, 12)
            .background(
              Capsule(style: .continuous)
                .fill(AppTheme.Colors.uploadToastBackground)
            )
            .padding(.horizontal, 24)
            .padding(.bottom, 24)
        }
      }
      .animation(.easeInOut(duration: 0.22), value: uiState.photoUploadToastIdentity)
      .animation(.easeInOut(duration: 0.22), value: uiState.toastMessage)
      .allowsHitTesting(false)
    }
  }
}
