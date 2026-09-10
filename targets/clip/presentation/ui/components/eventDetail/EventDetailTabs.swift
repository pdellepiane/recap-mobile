import SwiftUI

struct EventDetailTabs: View {
  @Binding var activeTab: EventDetailViewModel.Tab
  var showChallengesDot: Bool = false

  var body: some View {
    HStack(spacing: AppTheme.EventDetailMetrics.tabGap) {
      tabButton(
        title: ClipStrings.tabAlbum,
        tab: .album,
        showDot: false
      )
      tabButton(
        title: ClipStrings.tabChallenges,
        tab: .challenges,
        showDot: showChallengesDot
      )
    }
    .frame(maxWidth: .infinity)
    .padding(.bottom, AppTheme.EventDetailMetrics.tabsBottom)
  }

  private func tabButton(title: String, tab: EventDetailViewModel.Tab, showDot: Bool) -> some View {
    let isActive = activeTab == tab
    return Button {
      ClipMixpanelClient.shared.trackEvent(
        ClipAnalyticsEvents.switchEventDetailTab,
        what: tab == .album ? "album" : "challenges",
        why: "user_navigation"
      )
      activeTab = tab
    } label: {
      HStack(spacing: 6) {
        if showDot {
          Circle()
            .fill(AppTheme.Colors.errorColor)
            .frame(width: 6, height: 6)
        }
        Text(title)
          .font(AppTheme.Typography.signikaRegular(14))
          .foregroundColor(isActive ? AppTheme.Colors.shutterActive : AppTheme.Colors.textPrimary)
      }
      .padding(.horizontal, AppTheme.EventDetailMetrics.tabHorizontalPadding)
      .padding(.vertical, AppTheme.EventDetailMetrics.tabVerticalPadding)
      .overlay(
        Capsule()
          .stroke(
            isActive ? AppTheme.Colors.shutterActive : AppTheme.Colors.white60,
            lineWidth: isActive ? 2 : 1
          )
      )
    }
    .buttonStyle(AppButtonPressedStyle())
  }
}
