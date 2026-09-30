import SwiftUI

private enum EventDetailRoute: Hashable {
  case download
}

struct EventDetailScreen: View {
  @EnvironmentObject private var session: ClipSessionViewModel
  @EnvironmentObject private var uiState: ClipUIStateViewModel
  @StateObject private var viewModel = EventDetailViewModel()
  @State private var navigationPath = NavigationPath()

  var body: some View {
    NavigationStack(path: $navigationPath) {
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
                EventDetailPromoBanner(onSeeMoreTap: openDownload)
                EventDetailAlbumGrid(
                  photos: viewModel.photos,
                  isLoading: viewModel.isLoading && !viewModel.photosLoaded,
                  onPhotoPress: { photo in
                    ClipMixpanelClient.shared.trackEvent(
                      ClipAnalyticsEvents.tapPhotoPress,
                      what: "clip_album_photo",
                      why: "user_navigation",
                      extras: ["photo_id": photo.id]
                    )
                    openDownload()
                  },
                  onLikePress: { photo in
                    ClipMixpanelClient.shared.trackEvent(
                      ClipAnalyticsEvents.tapPhotoLike,
                      what: "clip_album_like",
                      why: "user_navigation",
                      extras: ["photo_id": photo.id]
                    )
                    openDownload()
                  }
                )
              case .challenges:
                EventDetailChallengesList(
                  challenges: viewModel.challenges,
                  onChallengePress: { challenge in
                    ClipMixpanelClient.shared.trackEvent(
                      ClipAnalyticsEvents.tapSelectChallenge,
                      what: "clip_challenge_card",
                      why: "user_navigation",
                      extras: [
                        "challenge_id": challenge.id,
                        "challenge_kind": challenge.kind == .quiz ? "quiz" : "photo",
                      ]
                    )
                    openDownload()
                  }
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

      FloatingCameraFab(
        onPress: {
          ClipMixpanelClient.shared.trackEvent(
            ClipAnalyticsEvents.tapEventDetailCameraFab,
            what: "clip_camera_fab",
            why: "user_navigation"
          )
          session.goToCamera()
        },
        showTooltip: showUploadFirstPhotoTooltip
      )
        .padding(.horizontal, AppTheme.EventDetailMetrics.fabTrailing)
        .padding(.bottom, 8)
    }
    .toolbar(.hidden, for: .navigationBar)
    .navigationDestination(for: EventDetailRoute.self) { route in
      switch route {
      case .download:
        DownloadAppScreen(eventDetail: viewModel)
          .toolbar(.hidden, for: .navigationBar)
      }
    }
    .fullScreenCover(isPresented: cameraPresented) {
      CameraScreen()
        .environmentObject(session)
        .environmentObject(uiState)
        .toolbar(.hidden, for: .navigationBar)
    }
    }
    .task(id: "\(session.event?.id ?? "")-\(session.mediaRevision)") {
      guard let event = session.event else { return }
      if let updated = await viewModel.load(event: event) {
        session.event = updated
        ClipLiveActivity.sync(event: updated, photoCount: viewModel.photos.count)
      } else {
        ClipLiveActivity.sync(event: event, photoCount: viewModel.photos.count)
      }
    }
    .onAppear {
      presentDownloadIfNeeded()
    }
    .onChange(of: session.route) { _ in
      presentDownloadIfNeeded()
    }
    .onChange(of: navigationPath.count) { count in
      if count == 0, case .download = session.route {
        session.goToDetail()
      }
    }
  }

  private var cameraPresented: Binding<Bool> {
    Binding(
      get: {
        if case .camera = session.route { return true }
        return false
      },
      set: { presented in
        if !presented {
          session.goToDetail()
        }
      }
    )
  }

  private func openDownload() {
    if navigationPath.isEmpty {
      navigationPath.append(EventDetailRoute.download)
    }
  }

  private func presentDownloadIfNeeded() {
    guard case .download = session.route else { return }
    openDownload()
  }

  private var showUploadFirstPhotoTooltip: Bool {
    if session.hasUploadedPhoto { return false }
    if viewModel.hasPhoto(authoredBy: session.guestSession?.name) { return false }
    return viewModel.photosLoaded
  }
}
