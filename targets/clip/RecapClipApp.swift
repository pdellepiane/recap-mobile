import SwiftUI

@main
struct RecapClipApp: App {
  @Environment(\.scenePhase) private var scenePhase
  @StateObject private var session = ClipSessionViewModel()
  @State private var lastHandledURL: URL?

  init() {
    ClipFontRegistry.registerIfNeeded()
    ClipAppsFlyerService.shared.configureIfNeeded()
    ClipMixpanelClient.shared.configureIfNeeded()
  }

  var body: some Scene {
    WindowGroup {
      RootView()
        .environmentObject(session)
        .preferredColorScheme(.dark)
        .onAppear {
          ClipKeychainStore.logStoredSessions("clip-launch")
          ClipLiveActivity.endExpired()
          ClipAppsFlyerService.shared.onInvitationCode = { code in
            session.handleResolvedInvitationCode(code)
          }
        }
        .onOpenURL { url in
          let isCamera = ClipURLParser.invocation(from: url).openCamera
          if lastHandledURL != url || isCamera {
            lastHandledURL = url
            session.handleInvocationURL(url)
          }
        }
        .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { activity in
          // AppsFlyer App Clip attribution (must run before routing).
          ClipAppsFlyerService.shared.continueUserActivity(activity)
          // Universal link from QR code or other sources
          if let url = activity.webpageURL {
            let isCamera = ClipURLParser.invocation(from: url).openCamera
            if lastHandledURL != url || isCamera {
              lastHandledURL = url
              session.handleInvocationURL(url)
            }
          }
        }
        .onChange(of: scenePhase) { phase in
          if phase == .active {
            ClipAppsFlyerService.shared.start()
            ClipLiveActivity.endExpired()
          }
          if phase == .background {
            ClipMixpanelClient.shared.flush()
          }
        }
    }
  }
}
