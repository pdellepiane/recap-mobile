import Foundation
import os
import UIKit

#if canImport(Mixpanel)
  import Mixpanel
#endif

/// Mixpanel Swift SDK for the App Clip. Mirrors `src/core/analytics/index.ts`:
/// `what` / `why` / `when` / `who_*` plus `screen_viewed` and named tap events.
final class ClipMixpanelClient: @unchecked Sendable {
  static let shared = ClipMixpanelClient()

  private static let log = Logger(
    subsystem: "com.sinenvolturas.recap.Clip",
    category: "mixpanel"
  )

  private var isConfigured = false
  private var actorUserId = "anonymous"
  private var actorRole = "clip_guest"
  private var actorAuthenticated = false

  func configureIfNeeded() {
    #if canImport(Mixpanel)
      guard !isConfigured else { return }
      guard let token else {
        Self.log.info("Mixpanel token missing")
        return
      }

      Mixpanel.initialize(
        token: token,
        trackAutomaticEvents: false,
        superProperties: [
          "source": "app_clip",
          "os_name": "iOS",
        ],
        serverURL: serverURL.absoluteString
      )
      #if DEBUG
        Mixpanel.mainInstance().loggingEnabled = true
      #endif
      isConfigured = true
      Self.log.info("Mixpanel initialized host=\(self.serverURL.host ?? "", privacy: .public)")
    #endif
  }

  func setActor(userId: String?, role: String?, authenticated: Bool) {
    actorUserId = userId?.nilIfEmpty ?? "anonymous"
    actorRole = role?.nilIfEmpty ?? "clip_guest"
    actorAuthenticated = authenticated
  }

  func trackEvent(_ eventName: String, what: String, why: String, extras: [String: Any] = [:]) {
    Self.log.info("\(eventName, privacy: .public) what=\(what, privacy: .public)")
    #if canImport(Mixpanel)
      configureIfNeeded()
      guard isConfigured else { return }
      var properties = withContext(what: what, why: why)
      merge(extras, into: &properties)
      Mixpanel.mainInstance().track(event: eventName, properties: properties)
      Mixpanel.mainInstance().flush()
    #endif
  }

  func trackRouteEnter(routePath: String, routeSegments: [String], routeParams: [String: String] = [:]) {
    var extras: [String: Any] = [
      "route_path": routePath,
      "route_segments": routeSegments.joined(separator: "/"),
    ]
    for (key, value) in routeParams {
      extras["route_params_\(key)"] = value
    }
    trackEvent(
      ClipAnalyticsEvents.screenViewed,
      what: routePath,
      why: "navigation_enter",
      extras: extras
    )
  }

  func flush() {
    #if canImport(Mixpanel)
      guard isConfigured else { return }
      Mixpanel.mainInstance().flush()
    #endif
  }

  private var token: String? {
    let fromEnv = ProcessInfo.processInfo.environment["EXPO_PUBLIC_MIXPANEL_TOKEN"]?
      .trimmingCharacters(in: .whitespacesAndNewlines)
      .nilIfEmpty
    let fromPlist = (Bundle.main.object(forInfoDictionaryKey: "RecapMixpanelToken") as? String)?
      .trimmingCharacters(in: .whitespacesAndNewlines)
      .nilIfEmpty
    return fromEnv ?? fromPlist
  }

  private var serverURL: URL {
    let fromEnv = ProcessInfo.processInfo.environment["EXPO_PUBLIC_MIXPANEL_SERVER_URL"]?
      .trimmingCharacters(in: .whitespacesAndNewlines)
      .nilIfEmpty
    let fromPlist = (Bundle.main.object(forInfoDictionaryKey: "RecapMixpanelServerURL") as? String)?
      .trimmingCharacters(in: .whitespacesAndNewlines)
      .nilIfEmpty
    let raw = (fromEnv ?? fromPlist ?? "https://api.mixpanel.com")
      .trimmingCharacters(in: CharacterSet(charactersIn: "/"))
    return URL(string: raw) ?? URL(string: "https://api.mixpanel.com")!
  }

  #if canImport(Mixpanel)
    private func withContext(what: String, why: String) -> Properties {
      var properties: Properties = [
        "what": what,
        "why": why,
        "when": ISO8601DateFormatter().string(from: Date()),
        "who_user_id": actorUserId,
        "who_role": actorRole,
        "who_authenticated": actorAuthenticated,
        "os_name": "iOS",
        "os_version": UIDevice.current.systemVersion,
        "source": "app_clip",
      ]
      if let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString")
        as? String
      {
        properties["app_version"] = version
      }
      return properties
    }

    private func merge(_ extras: [String: Any], into properties: inout Properties) {
      for (key, value) in extras {
        if let value = value as? String {
          properties[key] = value
        } else if let value = value as? Int {
          properties[key] = value
        } else if let value = value as? Bool {
          properties[key] = value
        } else if let value = value as? Double {
          properties[key] = value
        } else {
          properties[key] = String(describing: value)
        }
      }
    }
  #endif
}
