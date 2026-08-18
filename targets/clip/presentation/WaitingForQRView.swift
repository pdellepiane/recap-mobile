import SwiftUI

struct WaitingForQRView: View {
  @EnvironmentObject private var session: ClipSessionController

  var body: some View {
    VStack(alignment: .leading, spacing: 12) {
      Text(ClipStrings.badge)
        .font(.caption.weight(.semibold))
        .foregroundStyle(.orange)
      Text(ClipStrings.waitingTitle)
        .font(.title2.weight(.bold))
        .foregroundStyle(.white)
      Text(ClipStrings.waitingBody)
        .font(.body)
        .foregroundStyle(.white.opacity(0.7))
        .fixedSize(horizontal: false, vertical: true)

      // TestFlight / local launches have no App Clip invocation URL — use mock events for QA.
      // Real venue flow always arrives via https://…/e/{eventId}.
      VStack(spacing: 10) {
        Button(ClipStrings.qaSkipLive) {
          Task { await session.openEvent(id: "clip-live-1") }
        }
        .buttonStyle(ClipPrimaryButtonStyle())

        Button(ClipStrings.qaSkipFinished) {
          Task { await session.openEvent(id: "clip-finished-1") }
        }
        .buttonStyle(ClipSecondaryButtonStyle())
      }
      .padding(.top, 20)

      Spacer()
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(28)
  }
}

private struct ClipSecondaryButtonStyle: ButtonStyle {
  func makeBody(configuration: Configuration) -> some View {
    configuration.label
      .font(.headline)
      .frame(maxWidth: .infinity)
      .padding(.vertical, 14)
      .foregroundStyle(.white)
      .background(
        Color.white.opacity(configuration.isPressed ? 0.12 : 0.18),
        in: RoundedRectangle(cornerRadius: 14)
      )
  }
}
