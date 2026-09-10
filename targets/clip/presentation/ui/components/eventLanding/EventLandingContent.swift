import SwiftUI

struct EventLandingContent: View {
  let viewModel: EventLandingViewModel
  @Binding var guestName: String
  @FocusState.Binding var isNameFieldFocused: Bool
  let scrollAnchorId: String
  let onJoin: () -> Void

  var body: some View {
    VStack(spacing: 0) {
      landingBody
        .frame(maxWidth: .infinity, alignment: .top)
      Spacer(minLength: 16)
      versionLabel
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
  }

  @ViewBuilder
  private var landingBody: some View {
    if viewModel.isEventLoading && viewModel.currentEvent == nil {
      EventLoadingPlaceholder()
    } else if let event = viewModel.currentEvent {
      VStack(alignment: .leading, spacing: 16) {
        EventDetailsCard(
          event: event,
          guestName: $guestName,
          isNameFieldFocused: $isNameFieldFocused,
          scrollAnchorId: scrollAnchorId,
          isFormValid: viewModel.isFormValid,
          isLoading: viewModel.isLoading,
          onJoin: {
            isNameFieldFocused = false
            onJoin()
          }
        )

        if let errorMessage = viewModel.errorMessage {
          Text(errorMessage)
            .font(AppTheme.Typography.medium(14))
            .foregroundColor(AppTheme.Colors.errorColor)
            .multilineTextAlignment(.center)
            .frame(maxWidth: .infinity)
            .padding(.horizontal, AppTheme.LandingMetrics.horizontalInset)
        }
      }
    } else if viewModel.currentInvitationCode == nil && viewModel.errorMessage == nil {
      EventWaitingView()
    } else {
      EventErrorView(
        message: viewModel.errorMessage ?? ClipStrings.eventNotFound,
      )
    }
  }

  private var versionLabel: some View {
    Text(ClipAPIConfig.displayVersion)
      .font(AppTheme.Typography.signikaRegular(14))
      .foregroundStyle(AppTheme.Colors.textPrimary)
      .padding(.bottom, 20)
      .allowsHitTesting(false)
  }
}
