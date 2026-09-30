import Foundation

/// Event names match `src/core/analytics/events.ts`.
enum ClipAnalyticsEvents {
  static let screenViewed = "screen_viewed"

  static let tapBackButton = "tap_back_button"
  static let tapCloseButton = "tap_close_button"
  static let switchEventDetailTab = "switch_event_detail_tab"

  static let tapEventDetailCameraFab = "tap_event_detail_camera_fab"
  static let tapCameraCapture = "tap_camera_capture"
  static let toggleCameraFlash = "toggle_camera_flash"
  static let toggleCameraFacing = "toggle_camera_facing"

  static let tapSelectChallenge = "tap_select_challenge"
  static let tapSubmitChallenge = "tap_submit_challenge"
  static let tapPhotoLike = "tap_photo_like"
  static let tapPhotoPress = "tap_photo_press"

  static let tapOpenGallery = "tap_open_gallery"
  static let tapSelectPhotoFromGallery = "tap_select_photo_from_gallery"
  static let tapAddPhoto = "tap_add_photo"
  static let tapDiscardPhoto = "tap_discard_photo"
  static let tapDiscardPreview = "tap_discard_preview"

  static let tapLogout = "tap_logout"
  static let tapBanner = "tap_banner"
  static let tapAllowPermission = "tap_allow_permission"
  static let formSubmit = "form_submit"
  static let tapDownloadApp = "tap_download_app"
  static let errorOccurred = "error_occurred"
  static let liveActivityStarted = "live_activity_started"
  static let liveActivityUpdated = "live_activity_updated"
}
