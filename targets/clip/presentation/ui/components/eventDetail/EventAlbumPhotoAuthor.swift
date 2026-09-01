import SwiftUI

struct EventAlbumPhotoAuthor: View {
  let name: String
  let avatarUrl: String?
  var avatarSize: CGFloat = AppTheme.EventDetailMetrics.albumPhotoAvatar
  var nameSize: CGFloat = 16

  var body: some View {
    HStack(spacing: 10) {
      avatar
      Text(name)
        .font(AppTheme.Typography.signikaSemiBold(nameSize))
        .foregroundColor(AppTheme.Colors.textPrimary)
        .lineLimit(1)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
  }

  @ViewBuilder
  private var avatar: some View {
    if let avatarUrl, let url = URL(string: avatarUrl) {
      AsyncImage(url: url) { phase in
        switch phase {
        case .success(let image):
          image.resizable().scaledToFill()
        default:
          placeholder
        }
      }
      .frame(width: avatarSize, height: avatarSize)
      .clipShape(Circle())
    } else {
      placeholder
    }
  }

  private var placeholder: some View {
    Text(initial)
      .font(AppTheme.Typography.bold(nameSize))
      .foregroundColor(AppTheme.Colors.textPrimary)
      .frame(width: avatarSize, height: avatarSize)
      .background(Circle().fill(AppTheme.Colors.backgroundElevated))
  }

  private var initial: String {
    guard let first = name.trimmingCharacters(in: .whitespacesAndNewlines).first else {
      return "?"
    }
    return String(first).uppercased()
  }
}
