import SwiftUI

@main
struct RecapClipApp: App {
  @StateObject private var session = ClipSessionController()

  var body: some Scene {
    WindowGroup {
      ClipRootView()
        .environmentObject(session)
        .preferredColorScheme(.dark)
        .onOpenURL { url in
          session.handleInvocationURL(url)
        }
        .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { activity in
          if let url = activity.webpageURL {
            session.handleInvocationURL(url)
          }
        }
        .task {
          await session.bootstrapFromLaunch()
        }
    }
  }
}
