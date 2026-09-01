import SwiftUI

struct EventDetailAlbumTile: View {
  let photo: ClipPhoto
  let width: CGFloat
  var height: CGFloat? = nil
  var marginBottom: CGFloat = ClipAlbumLayout.colGap

  private var tileHeight: CGFloat {
    height ?? width / CGFloat(max(photo.aspectRatio, 0.01))
  }

  private var heartColor: Color {
    photo.likedByMe ? AppTheme.Colors.errorColor : AppTheme.Colors.textPrimary
  }

  var body: some View {
    ZStack(alignment: .bottom) {
      photoButton
      overlay
    }
    .frame(width: width, height: tileHeight)
    .clipped()
    .background(AppTheme.Colors.backgroundTertiary)
    .padding(.bottom, marginBottom)
  }

  private var photoButton: some View {
    photoImage
      .frame(width: width, height: tileHeight)
      .clipped()
      .accessibilityLabel(ClipStrings.photoA11y(author: photo.authorShort))
  }

  @ViewBuilder
  private var photoImage: some View {
    if let url = URL(string: photo.imageUrl) {
      AsyncImage(url: url) { phase in
        switch phase {
        case .success(let image):
          image.resizable().scaledToFill()
        default:
          AppTheme.Colors.backgroundTertiary
        }
      }
    } else {
      AppTheme.Colors.backgroundTertiary
    }
  }

  private var overlay: some View {
    HStack(alignment: .center, spacing: AppTheme.EventDetailMetrics.albumGap) {
      authorRow
      likesControl
    }
    .padding(AppTheme.EventDetailMetrics.albumOverlayPadding)
    .frame(maxWidth: .infinity, alignment: .leading)
    .background(AppTheme.Colors.black55)
  }

  private var authorRow: some View {
    HStack(spacing: 6) {
      authorAvatar
      Text(photo.authorShort)
        .font(AppTheme.Typography.signikaSemiBold(AppTheme.EventDetailMetrics.albumAuthorNameSize))
        .foregroundColor(AppTheme.Colors.textPrimary)
        .lineLimit(1)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .allowsHitTesting(false)
  }

  @ViewBuilder
  private var authorAvatar: some View {
    let size = AppTheme.EventDetailMetrics.albumAuthorAvatar
    if let avatar = photo.authorAvatarUrl, let url = URL(string: avatar) {
      AsyncImage(url: url) { phase in
        switch phase {
        case .success(let image):
          image.resizable().scaledToFill()
        default:
          avatarPlaceholder
        }
      }
      .frame(width: size, height: size)
      .clipShape(Circle())
    } else {
      avatarPlaceholder
    }
  }

  private var avatarPlaceholder: some View {
    let size = AppTheme.EventDetailMetrics.albumAuthorAvatar
    return Text(photo.authorInitial)
      .font(AppTheme.Typography.bold(11))
      .foregroundColor(AppTheme.Colors.textPrimary)
      .frame(width: size, height: size)
      .background(Circle().fill(AppTheme.Colors.backgroundElevated))
  }

  private var likesControl: some View {
    HStack(spacing: 4) {
      Image("heart-icon")
        .renderingMode(.template)
        .resizable()
        .scaledToFit()
        .frame(
          width: AppTheme.EventDetailMetrics.albumHeartSize,
          height: AppTheme.EventDetailMetrics.albumHeartSize
        )
        .foregroundColor(heartColor)
      Text(String(photo.likes))
        .font(AppTheme.Typography.signikaSemiBold(AppTheme.EventDetailMetrics.albumAuthorNameSize))
        .foregroundColor(AppTheme.Colors.textPrimary)
    }
    .allowsHitTesting(false)
  }
}
