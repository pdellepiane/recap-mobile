import SwiftUI

struct EventLandingScreen: View {
  @EnvironmentObject private var session: ClipSessionViewModel
  @StateObject private var viewModel = EventLandingViewModel()
  @FocusState private var isNameFieldFocused: Bool

  private let scrollAnchorId = "event-landing-join-button"

  var body: some View {
    ScrollableFormView(isNameFieldFocused: $isNameFieldFocused, scrollAnchorId: scrollAnchorId) {
      EventLandingContent(
        viewModel: viewModel,
        guestName: $viewModel.guestName,
        isNameFieldFocused: $isNameFieldFocused,
        scrollAnchorId: scrollAnchorId,
        onJoin: {
          Task {
            await viewModel.join()
          }
        }
      )
    }
    .onAppear {
      viewModel.session = session
      if session.guestSession == nil {
        viewModel.resetForm()
      }
    }
  }
}
