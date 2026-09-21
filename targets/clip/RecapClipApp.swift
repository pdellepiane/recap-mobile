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
          ClipAppsFlyerService.shared.onInvitationCode = { code in
            session.handleResolvedInvitationCode(code)
          }
        }
        .onOpenURL { url in
          // QR code scan via native camera app (has priority over bootstrap)
          if lastHandledURL != url {
            lastHandledURL = url
            session.handleInvocationURL(url)
          }
        }
        .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { activity in
          // AppsFlyer App Clip attribution (must run before routing).
          ClipAppsFlyerService.shared.continueUserActivity(activity)
          // Universal link from QR code or other sources
          if let url = activity.webpageURL, lastHandledURL != url {
            lastHandledURL = url
            session.handleInvocationURL(url)
          }
        }
        .onChange(of: scenePhase) { phase in
          if phase == .active {
            ClipAppsFlyerService.shared.start()
          }
          if phase == .background {
            ClipMixpanelClient.shared.flush()
          }
        }
    }
  }
}
