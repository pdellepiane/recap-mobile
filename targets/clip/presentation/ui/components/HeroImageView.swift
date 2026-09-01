import SwiftUI

struct HeroImageView: View {
  let imageUrl: String?
  let height: CGFloat

  var body: some View {
    Color.clear
      .frame(maxWidth: .infinity)
      .frame(height: height)
      .background {
        GeometryReader { geo in
          imageContent
            .frame(width: geo.size.width, height: geo.size.height)
            .clipped()
        }
      }
      .clipped()
  }

  @ViewBuilder
  private var imageContent: some View {
    if let imageUrl, let url = URL(string: imageUrl) {
      AsyncImage(url: url) { phase in
        switch phase {
        case .success(let image):
          image
            .resizable()
            .scaledToFill()
        case .failure:
          Color.gray.opacity(0.3)
        default:
          Color.gray.opacity(0.3)
        }
      }
    } else {
      Color.gray.opacity(0.2)
    }
  }
}
