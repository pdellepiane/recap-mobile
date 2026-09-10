import Foundation
import os

/// Console + Mixpanel breadcrumbs for Clip photo capture/upload failures.
enum ClipPhotoDebug {
  private static let log = Logger(
    subsystem: "com.sinenvolturas.recap.Clip",
    category: "photo"
  )

  static func report(
    what: String,
    why: String,
    errorKind: String,
    extras: [String: Any] = [:],
    error: Error? = nil
  ) {
    var payload = extras
    payload["error_kind"] = errorKind
    payload["api_host"] = ClipAPIConfig.baseURL.host ?? ""
    if let error {
      let ns = error as NSError
      payload["nserror_domain"] = ns.domain
      payload["nserror_code"] = ns.code
      payload["error_description"] = error.localizedDescription
      if let urlError = error as? URLError {
        payload["url_error_code"] = urlError.code.rawValue
      }
      if let api = error as? ClipAPIError {
        payload["api_kind"] = api.analyticsKind
        payload["api_message"] = api.analyticsMessage
      }
    }

    let summary = payload.keys.sorted().compactMap { key -> String? in
      guard let value = payload[key] else { return nil }
      return "\(key)=\(value)"
    }.joined(separator: " ")
    log.error("\(what, privacy: .public) why=\(why, privacy: .public) \(summary, privacy: .public)")

    ClipMixpanelClient.shared.trackEvent(
      ClipAnalyticsEvents.errorOccurred,
      what: what,
      why: why,
      extras: payload
    )
  }
}
