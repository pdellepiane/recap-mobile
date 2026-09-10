import SwiftUI

struct EventDetailChallengeCard: View {
  let challenge: ClipChallenge
  let listPosition: Int
  var compact: Bool = false
  var onPress: () -> Void

  private var isQuiz: Bool { challenge.kind == .quiz }

  var body: some View {
    Button(action: onPress) { cardContent }
      .buttonStyle(AppButtonPressedStyle())
  }

  private var cardContent: some View {
    HStack(alignment: .center, spacing: 12) {
      VStack(alignment: .leading, spacing: 8) {
        HStack(spacing: 6) {
          Image(isQuiz ? "question-icon" : "reto-photo-label-icon")
            .resizable()
            .scaledToFit()
            .frame(width: AppTheme.EventDetailMetrics.challengeIconWidth, height: AppTheme.EventDetailMetrics.challengeIconHeight)
            .foregroundColor(AppTheme.Colors.textPrimary)

          Text(ClipStrings.challengeNumber(n: listPosition))
            .font(AppTheme.Typography.signikaSemiBold(16))
            .foregroundColor(isQuiz ? AppTheme.Colors.brandLight : AppTheme.Colors.shutterActive)

          if !compact {
            Text(ClipStrings.responseCount(challenge.responsesCount))
              .font(AppTheme.Typography.signikaLight(16))
              .foregroundColor(AppTheme.Colors.textPrimary)
          }
        }
        Text(challenge.question)
          .font(AppTheme.Typography.signikaRegular(compact ? 16 : 20))
          .foregroundColor(AppTheme.Colors.textPrimary)
          .multilineTextAlignment(.leading)
          .lineLimit(compact ? 1 : nil)
          .truncationMode(.tail)
          .fixedSize(horizontal: false, vertical: !compact)
          .frame(maxWidth: .infinity, alignment: .leading)
      }
      .frame(maxWidth: .infinity, alignment: .leading)

      Image("caret-right-icon")
        .resizable()
        .scaledToFit()
        .frame(height: AppTheme.EventDetailMetrics.challengeCaretIconHeight)
        .foregroundColor(AppTheme.Colors.backgroundPrimary)
    }
    .padding(.trailing, 25)
    .padding(.leading, 18)
    .frame(maxWidth: .infinity, minHeight: compact ? 84 : 100, alignment: .leading)
    .background(alignment: .bottomLeading) {
      Image(isQuiz ? "reto-quiz-corner" : "reto-photo-corner")
        .resizable()
        .scaledToFit()
        .frame(width: 92, height: 92)
        .offset(x: 0, y: 8)
        .allowsHitTesting(false)
    }
    .background(AppTheme.Colors.backgroundTertiary)
    .clipShape(RoundedRectangle(cornerRadius: AppTheme.EventDetailMetrics.challengeCardRadius, style: .continuous))
    .contentShape(RoundedRectangle(cornerRadius: AppTheme.EventDetailMetrics.challengeCardRadius, style: .continuous))
  }
}
