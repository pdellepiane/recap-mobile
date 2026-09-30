import SwiftUI

struct RecapLiveActivityCompactView: View {
  let state: RecapLiveActivityAttributes.ContentState
  let eventId: String
  var showsCameraButton: Bool = true

  var body: some View {
    HStack(spacing: 10) {
      RecapLiveActivityLogoMark(size: RecapLiveActivityTheme.compactLogoSize)

      VStack(alignment: .leading, spacing: 1) {
        Text(state.appName)
          .font(.system(size: 14, weight: .semibold))
          .foregroundStyle(RecapLiveActivityTheme.textPrimary)
          .lineLimit(1)
        Text(state.eventTitle)
          .font(.system(size: 12, weight: .regular))
          .foregroundStyle(RecapLiveActivityTheme.textSecondary)
          .lineLimit(1)
      }

      Spacer(minLength: 8)

      if showsCameraButton {
        RecapLiveActivityVerticalDivider()
          .frame(height: 28)
        RecapLiveActivityCameraButton(
          eventId: eventId,
          eventTitle: state.eventTitle,
          cameraURL: state.cameraURL,
          style: .compact
        )
      }
    }
    .padding(.horizontal, RecapLiveActivityTheme.horizontalPadding)
    .padding(.vertical, 10)
    .frame(maxWidth: .infinity, minHeight: RecapLiveActivityTheme.compactHeight, alignment: .leading)
  }
}

struct RecapLiveActivityExpandedView: View {
  let state: RecapLiveActivityAttributes.ContentState
  let eventId: String

  var body: some View {
    VStack(alignment: .leading, spacing: 14) {
      HStack(alignment: .top, spacing: 10) {
        RecapLiveActivityLogoMark(size: RecapLiveActivityTheme.expandedLogoSize)

        VStack(alignment: .leading, spacing: 2) {
          Text(state.appName)
            .font(.system(size: 15, weight: .semibold))
            .foregroundStyle(RecapLiveActivityTheme.textPrimary)
            .lineLimit(1)
          Text(state.eventTitle)
            .font(.system(size: 13, weight: .regular))
            .foregroundStyle(RecapLiveActivityTheme.textSecondary)
            .lineLimit(1)
        }

        Spacer(minLength: 8)

        RecapLiveActivityCameraButton(
          eventId: eventId,
          eventTitle: state.eventTitle,
          cameraURL: state.cameraURL,
          style: .expanded(title: state.uploadTitle)
        )
      }
    }
    .padding(.horizontal, RecapLiveActivityTheme.horizontalPadding)
    .padding(.vertical, 14)
    .frame(maxWidth: .infinity, minHeight: RecapLiveActivityTheme.expandedMinHeight, alignment: .leading)
  }
}

private struct RecapLiveActivityVerticalDivider: View {
  var body: some View {
    Rectangle()
      .fill(RecapLiveActivityTheme.divider)
      .frame(width: 1)
  }
}

struct RecapLiveActivityLogoMark: View {
  let size: CGFloat

  var body: some View {
    Image("recapLogo")
      .resizable()
      .scaledToFill()
      .frame(width: size, height: size)
      .clipShape(RoundedRectangle(cornerRadius: size * 0.28, style: .continuous))
      .accessibilityHidden(true)
  }
}

struct RecapLiveActivityCameraButton: View {
  enum Style {
    case compact
    case island
    case expanded(title: String)
  }

  let eventId: String
  let eventTitle: String
  var cameraURL: String = ""
  let style: Style

  var body: some View {
    let destination = RecapLiveActivityURL.camera(eventId: eventId, title: eventTitle, cameraURL: cameraURL)
    Group {
      if #available(iOSApplicationExtension 17.0, *) {
        Link(destination: destination) {
          label
        }
      } else {
        label
      }
    }
    .widgetURL(destination)
  }

  @ViewBuilder
  private var label: some View {
    switch style {
    case .compact:
      Image(systemName: "camera.fill")
        .font(.system(size: 14, weight: .semibold))
        .foregroundStyle(RecapLiveActivityTheme.onAccent)
        .frame(width: RecapLiveActivityTheme.compactCameraSize, height: RecapLiveActivityTheme.compactCameraSize)
        .background(RecapLiveActivityTheme.accent, in: Circle())
    case .island:
      Image(systemName: "camera.fill")
        .font(.system(size: 11, weight: .semibold))
        .foregroundStyle(RecapLiveActivityTheme.onAccent)
        .frame(width: 24, height: 24)
        .background(RecapLiveActivityTheme.accent, in: Circle())
    case .expanded(let title):
      HStack(spacing: 6) {
        Image(systemName: "camera.fill")
          .font(.system(size: 13, weight: .semibold))
        Text(title)
          .font(.system(size: 13, weight: .semibold))
          .lineLimit(1)
      }
      .foregroundStyle(RecapLiveActivityTheme.onAccent)
      .padding(.horizontal, 14)
      .padding(.vertical, 10)
      .background(RecapLiveActivityTheme.accent, in: Capsule())
    }
  }
}
