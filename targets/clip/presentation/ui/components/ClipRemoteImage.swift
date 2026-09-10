import SwiftUI

/// Remote image that reads memory/disk cache on first frame so tab switches do not flash a download.
struct ClipRemoteImage<Placeholder: View>: View {
  let url: URL?
  var contentMode: ContentMode = .fill
  @ViewBuilder var placeholder: () -> Placeholder

  @State private var loaded: (url: URL, image: UIImage)?

  var body: some View {
    let displayed = displayedImage
    Group {
      if let displayed {
        Image(uiImage: displayed)
          .resizable()
          .aspectRatio(contentMode: contentMode)
      } else {
        placeholder()
      }
    }
    .task(id: url) {
      guard let url else {
        loaded = nil
        return
      }
      if let cached = ClipImageCache.shared.image(for: url) {
        loaded = (url, cached)
        return
      }
      if let image = await ClipImageCache.shared.load(url) {
        loaded = (url, image)
      }
    }
  }

  private var displayedImage: UIImage? {
    if let url, let cached = ClipImageCache.shared.image(for: url) {
      return cached
    }
    if let loaded, loaded.url == url {
      return loaded.image
    }
    return nil
  }
}
