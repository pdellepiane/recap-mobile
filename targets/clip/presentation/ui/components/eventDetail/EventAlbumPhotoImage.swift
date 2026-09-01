import SwiftUI

struct EventAlbumPhotoImage: View {
  let imageUrl: String
  let accessibilityLabel: String

  @State private var scale: CGFloat = 1
  @State private var pinchStart: CGFloat = 1
  @State private var offset: CGSize = .zero
  @State private var dragStart: CGSize = .zero
  @State private var viewport: CGSize = .zero

  var body: some View {
    GeometryReader { geo in
      photo
        .scaleEffect(scale)
        .offset(offset)
        .frame(width: geo.size.width, height: geo.size.height)
        .contentShape(Rectangle())
        .gesture(pinchGesture)
        .simultaneousGesture(dragGesture)
        .onTapGesture(count: 2, perform: resetZoom)
        .onAppear { viewport = geo.size }
        .onChange(of: geo.size) { newSize in
          viewport = newSize
        }
    }
    .clipped()
    .accessibilityLabel(accessibilityLabel)
  }

  @ViewBuilder
  private var photo: some View {
    if let url = URL(string: imageUrl) {
      AsyncImage(url: url) { phase in
        switch phase {
        case .success(let image):
          image
            .resizable()
            .scaledToFit()
        default:
          ProgressView()
            .progressViewStyle(.circular)
            .tint(AppTheme.Colors.accentPrimary)
        }
      }
    } else {
      AppTheme.Colors.backgroundTertiary
    }
  }

  private var pinchGesture: some Gesture {
    MagnificationGesture()
      .onChanged { value in
        scale = min(4, max(0.5, pinchStart * value))
        clampOffset()
      }
      .onEnded { _ in
        if scale < 1.05 {
          resetZoom()
        } else {
          pinchStart = scale
          clampOffset()
        }
      }
  }

  private var dragGesture: some Gesture {
    DragGesture()
      .onChanged { value in
        guard scale > 1 else { return }
        offset = CGSize(
          width: dragStart.width + value.translation.width,
          height: dragStart.height + value.translation.height
        )
        clampOffset()
      }
      .onEnded { _ in
        dragStart = offset
        if scale <= 1 {
          resetZoom()
        }
      }
  }

  private func resetZoom() {
    withAnimation(.spring()) {
      scale = 1
      pinchStart = 1
      offset = .zero
      dragStart = .zero
    }
  }

  private func clampOffset() {
    let horizontalLimit = max(0, viewport.width * (scale - 1) / 2)
    let verticalLimit = max(0, viewport.height * (scale - 1) / 2)
    offset = CGSize(
      width: min(horizontalLimit, max(-horizontalLimit, offset.width)),
      height: min(verticalLimit, max(-verticalLimit, offset.height))
    )
  }
}
