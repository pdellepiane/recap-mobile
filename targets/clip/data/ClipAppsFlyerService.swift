import AppsFlyerLib
import Foundation

/// AppsFlyer attribution for venue QR / OneLink App Clip invocations.
/// Keys are injected at prebuild from EXPO_PUBLIC_APPSFLYER_* env vars.
enum ClipAppsFlyerService {
  private static var isConfigured = false

  static func configureIfNeeded() {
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
    isConfigured = true
  }

  static func start() {
    configureIfNeeded()
    guard isConfigured else { return }
    AppsFlyerLib.shared().start()
  }

  static func continueUserActivity(_ userActivity: NSUserActivity) {
    configureIfNeeded()
    guard isConfigured else { return }
    AppsFlyerLib.shared().continue(userActivity, restorationHandler: nil)
  }
}
