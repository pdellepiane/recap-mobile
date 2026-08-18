import SwiftUI

struct ClipRootView: View {
  @EnvironmentObject private var session: ClipSessionController

  var body: some View {
    ZStack {
      Color(red: 0.07, green: 0.07, blue: 0.07).ignoresSafeArea()

      switch session.route {
      case .waiting:
        WaitingForQRView()
      case .event:
        EventLandingView()
      case .camera:
        ClipCameraScreen()
      case .gallery:
        ClipGalleryScreen()
      }

      if let toast = session.toastMessage {
        VStack {
          Spacer()
          Text(toast)
            .font(.subheadline.weight(.semibold))
            .foregroundStyle(.white)
            .padding(.horizontal, 16)
            .padding(.vertical, 12)
            .background(.ultraThinMaterial, in: Capsule())
            .padding(.bottom, 28)
        }
        .transition(.move(edge: .bottom).combined(with: .opacity))
      }
    }
    .animation(.easeInOut(duration: 0.2), value: session.toastMessage)
  }
}
