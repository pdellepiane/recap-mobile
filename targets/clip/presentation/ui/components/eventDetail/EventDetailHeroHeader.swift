import SwiftUI
import UIKit

struct EventDetailHeroHeader: View {
  let coverImageUrl: String?
  let title: String
  let onLogout: () -> Void

  private var topInset: CGFloat {
    UIApplication.shared.connectedScenes
      .compactMap { $0 as? UIWindowScene }
      .flatMap(\.windows)
      .first { $0.isKeyWindow }?
      .safeAreaInsets.top ?? 47
  }

  var body: some View {
    VStack(spacing: 0) {
      ZStack(alignment: .topTrailing) {
        HeroImageView(imageUrl: coverImageUrl, height: AppTheme.EventDetailMetrics.heroHeight)
          .overlay(AppTheme.Colors.black70)

        AppButtonIcon(
          imageName: "user-icon",
          action: onLogout,
          size: AppTheme.EventDetailMetrics.profileButtonSize,
          backgroundColor: AppTheme.Colors.backgroundPrimary,
          accessibilityLabel: ClipStrings.logout,
        )
         .padding(.top, topInset + AppTheme.EventDetailMetrics.profileTopPadding)
         .padding(.trailing, AppTheme.EventDetailMetrics.profileTrailing)
        
      }

      CircleAvatar(imageUrl: coverImageUrl)
        .offset(y: -AppTheme.EventDetailMetrics.avatarSize / 2)
        .padding(.bottom, -AppTheme.EventDetailMetrics.avatarSize / 2 + 12)

      Text(title)
        .font(AppTheme.Typography.medium(28))
        .lineLimit(2)
        .lineSpacing(8)
        .multilineTextAlignment(.center)
        .foregroundColor(AppTheme.Colors.textPrimary)
        .fixedSize(horizontal: false, vertical: true)
        .frame(maxWidth: .infinity)
        .padding(.horizontal, AppTheme.EventDetailMetrics.contentInset)
        .padding(.top, 12)
        .padding(.bottom, 16)
    }
  }
}

private struct CircleAvatar: View {
  let imageUrl: String?

  var body: some View {
    Group {
      if let imageUrl, let url = URL(string: imageUrl) {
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
    .frame(
      width: AppTheme.EventDetailMetrics.avatarSize,
      height: AppTheme.EventDetailMetrics.avatarSize
    )
    .clipShape(Circle())
    .overlay(
      Circle()
        .stroke(AppTheme.Colors.shutterActive, lineWidth: AppTheme.EventDetailMetrics.avatarBorder)
    )
  }
}
