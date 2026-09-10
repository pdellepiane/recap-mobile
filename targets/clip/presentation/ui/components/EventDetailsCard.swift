import SwiftUI

struct EventDetailsCard: View {
  let event: ClipEvent
  @Binding var guestName: String
  var isNameFieldFocused: FocusState<Bool>.Binding
  let scrollAnchorId: String

  var isFormValid: Bool = false
  var isLoading: Bool = false
  var onJoin: () -> Void = {}

  private var appButtonText: String {
    isLoading ? ClipStrings.joining : ClipStrings.addPhotosButton
  }

  var body: some View {
    VStack(alignment: .leading, spacing: AppTheme.LandingMetrics.itemSpacing) {
      HeroImageView(imageUrl: event.coverImageUrl, height: AppTheme.LandingMetrics.heroHeight)

      VStack(alignment: .leading, spacing: AppTheme.LandingMetrics.itemSpacing) {
        VStack(spacing: 8) {
          Text(event.title)
            .font(AppTheme.Typography.largeTitle())
            .lineLimit(2)
            .lineSpacing(8)
            .multilineTextAlignment(.center)
            .foregroundColor(AppTheme.Colors.textPrimary)
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity)
        }

        AppTextField(
          placeholder: ClipStrings.nameInputPlaceholder,
          text: $guestName,
          isFocused: isNameFieldFocused,
          textContentType: .name,
          autocapitalization: .words,
          onSubmit: onJoin
        )

        AppButton(
          text: appButtonText,
          action: onJoin,
          isLoading: isLoading,
          isDisabled: !isFormValid,
          prefixAssetIcon: "camera-icon",
          accessibilityLabel: appButtonText,
          trackingEvent: ClipAnalyticsEvents.formSubmit,
          trackingWhat: "clip_join",
          trackingWhy: "join_event"
        )
        .id(scrollAnchorId)
      }
      .padding(.horizontal, AppTheme.LandingMetrics.horizontalInset)
    }
    .frame(maxWidth: .infinity, alignment: .topLeading)
  }
}
