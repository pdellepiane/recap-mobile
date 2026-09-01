import SwiftUI

struct CameraLoadingView: View {
  var body: some View {
    VStack {
      ProgressView()
        .progressViewStyle(.circular)
        .tint(.white)
        .scaleEffect(1.5, anchor: .center)
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(Color.black)
  }
}
