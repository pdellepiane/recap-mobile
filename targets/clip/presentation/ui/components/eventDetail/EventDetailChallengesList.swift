import SwiftUI

struct EventDetailChallengesList: View {
  enum Presentation {
    case eventDetail
    case downloadCollage
  }

  let challenges: [ClipChallenge]
  var onChallengePress: (ClipChallenge) -> Void
  var presentation: Presentation = .eventDetail

  var body: some View {
    switch presentation {
    case .eventDetail:
      eventDetailContent
    case .downloadCollage:
      downloadCollageContent
    }
  }

  private var eventDetailContent: some View {
    VStack(alignment: .leading, spacing: 0) {
      Text(ClipStrings.challengesSectionGuest)
        .font(AppTheme.Typography.signikaSemiBold(16))
        .lineSpacing(8)
        .foregroundColor(AppTheme.Colors.textPrimary)
        .padding(.bottom, 10)

      Text(ClipStrings.challengesGuestIntro)
        .font(AppTheme.Typography.signikaLight(14))
        .lineSpacing(6)
        .foregroundColor(AppTheme.Colors.textSecondary)
        .padding(.bottom, 24)

      VStack(spacing: AppTheme.EventDetailMetrics.challengeRowGap) {
        ForEach(Array(challenges.enumerated()), id: \.element.id) { index, challenge in
          EventDetailChallengeCard(
            challenge: challenge,
            listPosition: index + 1,
            onPress: { onChallengePress(challenge) }
          )
        }
      }
    }
  }

  /// Stacked, rotated cards matching the download collage mock (`download-icon-3`).
  private var downloadCollageContent: some View {
    ZStack {
      ForEach(Array(challenges.prefix(2).enumerated()), id: \.element.id) { index, challenge in
        EventDetailChallengeCard(
          challenge: challenge,
          listPosition: index + 1,
          compact: true,
          onPress: { onChallengePress(challenge) }
        )
        .frame(width: 300)
        .rotationEffect(.degrees(-10))
        .offset(x: index == 0 ? -6 : 10, y: CGFloat(index) * 98)
      }
    }
    .frame(width: AppTheme.DownloadMetrics.challengeListWidth)
    .scaleEffect(0.72, anchor: .center)
  }
}
