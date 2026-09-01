import SwiftUI

struct EventDetailScreen: View {
  @EnvironmentObject private var session: ClipSessionViewModel
  @StateObject private var viewModel = EventDetailViewModel()
  @State private var isDownloadPresented = false

  var body: some View {
    NavigationStack {
      ZStack(alignment: .bottomTrailing) {
      AppTheme.Colors.backgroundPrimary
        .ignoresSafeArea()

      if let event = session.event {
        ScrollView(.vertical, showsIndicators: false) {
          VStack(spacing: 0) {
            EventDetailHeroHeader(
              coverImageUrl: event.coverImageUrl,
              title: event.title,
              onLogout: session.logout
            )

            VStack(alignment: .leading, spacing: 0) {
              EventDetailTabs(
                activeTab: $viewModel.activeTab,
                showChallengesDot: !viewModel.challenges.isEmpty
              )

              switch viewModel.activeTab {
              case .album:
                EventDetailPromoBanner(photoUrl: viewModel.photos.first?.imageUrl)
                EventDetailAlbumGrid(
                  photos: viewModel.photos,
                  isLoading: viewModel.isLoading && !viewModel.photosLoaded
                )
              case .challenges:
                EventDetailChallengesList(
                  challenges: viewModel.challenges,
                  onChallengePress: { isDownloadPresented = true }
                )
              }
            }
            .padding(.horizontal, AppTheme.EventDetailMetrics.contentInset)
            .padding(.bottom, 120)
          }
        }
        .ignoresSafeArea(edges: .top)
      } else {
        EventErrorView(message: session.errorMessage ?? ClipStrings.eventNotFound)
      }

      FloatingCameraFab(onPress: session.goToCamera)
        .padding(.horizontal, AppTheme.EventDetailMetrics.fabTrailing)
        .padding(.bottom, 8)
    }
    .toolbar(.hidden, for: .navigationBar)
    .navigationBarBackButtonHidden(true)
    .navigationDestination(isPresented: $isDownloadPresented) {
      DownloadAppScreen()
        .toolbar(.hidden, for: .navigationBar)
        .navigationBarBackButtonHidden(true)
    }
    }
    .task(id: "\(session.event?.id ?? "")-\(session.mediaRevision)") {
      guard let event = session.event else { return }
      if let updated = await viewModel.load(event: event) {
        session.event = updated
      }
    }
  }
}
