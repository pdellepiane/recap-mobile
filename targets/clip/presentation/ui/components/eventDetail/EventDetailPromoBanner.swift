import SwiftUI

struct EventDetailPromoBanner: View {
  let photoUrl: String?
  let onSeeMoreTap: () -> Void = {}

  var body: some View {
    ZStack(alignment: .leading) {
      RoundedRectangle(cornerRadius: AppTheme.EventDetailMetrics.promoRadius, style: .continuous)
        .fill(AppTheme.Colors.brandPrimary)

      HStack(alignment: .center, spacing: 12) {
        VStack(alignment: .leading, spacing: 12) {
          Text(ClipStrings.promoBody)
            .font(AppTheme.Typography.signikaSemiBold(16))
            .lineSpacing(8)
            .foregroundColor(.white)
            .fixedSize(horizontal: false, vertical: true)

          Button(action: onSeeMoreTap) {
            HStack(spacing: 6) {
              Text(ClipStrings.seeMore)
                .font(AppTheme.Typography.signikaSemiBold(14))
              Image(systemName: "arrow.right")
                .font(.system(size: 11, weight: .bold))
            }
            .foregroundColor(.white)
            .padding(.horizontal, 14)
            .padding(.vertical, 8)
            .background(Capsule().fill(Color.black))
          }
          .buttonStyle(AppButtonPressedStyle())
        }
        .frame(maxWidth: .infinity, alignment: .leading)

        promoPhoto
      }
      .padding(16)
    }
    .frame(minHeight: AppTheme.EventDetailMetrics.promoHeight)
    .padding(.bottom, 20)
  }

  @ViewBuilder
  private var promoPhoto: some View {
    Group {
      if let photoUrl, let url = URL(string: photoUrl) {
        AsyncImage(url: url) { phase in
          switch phase {
          case .success(let image):
            image.resizable().scaledToFill()
          default:
            AppTheme.Colors.backgroundElevated
          }
        }
      } else {
        AppTheme.Colors.backgroundElevated
      }
    }
    .frame(width: 110, height: 120)
    .clipped()
    .rotationEffect(.degrees(8))
    .shadow(color: .black.opacity(0.35), radius: 8, y: 4)
  }
}
