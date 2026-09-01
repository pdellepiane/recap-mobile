import SwiftUI

struct EventDetailChallengesList: View {
  let challenges: [ClipChallenge]
  var onChallengePress: () -> Void

  var body: some View {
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
            onPress: onChallengePress
          )
        }
      }
    }
  }
}
