import SwiftUI

struct CameraUnavailableView: View {
  var body: some View {
    VStack {
      Text(ClipStrings.cameraUnavailable)
        .multilineTextAlignment(.center)
        .foregroundStyle(.white.opacity(0.85))
        .padding()
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(Color.black)
  }
}
