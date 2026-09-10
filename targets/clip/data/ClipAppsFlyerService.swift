import Foundation
import os

#if canImport(AppsFlyerLib)
  import AppsFlyerLib
#endif

/// AppsFlyer attribution for venue QR / OneLink App Clip invocations.
/// Keys are injected at prebuild from EXPO_PUBLIC_APPSFLYER_* env vars.
final class ClipAppsFlyerService: NSObject {
  static let shared = ClipAppsFlyerService()

  private static let log = Logger(
    subsystem: "com.sinenvolturas.recap.Clip",
    category: "appsflyer"
  )

  var onInvitationCode: ((String) -> Void)?

  private var isConfigured = false

  func configureIfNeeded() {
    #if canImport(AppsFlyerLib)
      guard !isConfigured else { return }
      guard
        let devKey = Bundle.main.object(forInfoDictionaryKey: "AppsFlyerDevKey") as? String,
        !devKey.isEmpty
      else {
        return
      }

      AppsFlyerLib.shared().appsFlyerDevKey = devKey
      if let appId = Bundle.main.object(forInfoDictionaryKey: "AppsFlyerAppleAppID") as? String,
        !appId.isEmpty
      {
        AppsFlyerLib.shared().appleAppID = appId
      }
      #if DEBUG
        AppsFlyerLib.shared().isDebug = true
      #endif
      AppsFlyerLib.shared().deepLinkDelegate = self
      isConfigured = true
    #endif
  }

  func start() {
    #if canImport(AppsFlyerLib)
      configureIfNeeded()
      guard isConfigured else { return }
      AppsFlyerLib.shared().start()
    #endif
  }

  func continueUserActivity(_ userActivity: NSUserActivity) {
    #if canImport(AppsFlyerLib)
      configureIfNeeded()
      guard isConfigured else { return }
      AppsFlyerLib.shared().continue(userActivity, restorationHandler: nil)
    #endif
  }
}

#if canImport(AppsFlyerLib)
  extension ClipAppsFlyerService: DeepLinkDelegate {
    func didResolveDeepLink(_ result: DeepLinkResult) {
      guard result.status == .found, let deepLink = result.deepLink else {
        Self.log.info("UDL not found")
        return
      }
      if let code = ClipURLParser.invitationCode(fromAppsFlyerClickEvent: deepLink.clickEvent) {
        Self.log.info("UDL invitation code \(code, privacy: .public)")
        onInvitationCode?(code)
      }
    }
  }
#endif
