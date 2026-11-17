export const ANALYTICS_EVENTS = {
  screen_viewed: 'screen_viewed',

  // Navigation
  tap_back_button: 'tap_back_button',
  tap_close_button: 'tap_close_button',
  switch_event_detail_tab: 'switch_event_detail_tab',

  // Photos/Media
  tap_event_detail_camera_fab: 'tap_event_detail_camera_fab',
  live_activity_started: 'live_activity_started',
  live_activity_updated: 'live_activity_updated',
  tap_camera_capture: 'tap_camera_capture',
  tap_photo_like: 'tap_photo_like',
  tap_photo_download: 'tap_photo_download',
  tap_photo_press: 'tap_photo_press',
  toggle_camera_flash: 'toggle_camera_flash',
  toggle_camera_facing: 'toggle_camera_facing',

  // Events
  tap_open_event: 'tap_open_event',
  tap_event_map: 'tap_event_map',
  tap_event_ranking: 'tap_event_ranking',
  tap_event_guests: 'tap_event_guests',
  event_detail_refreshed: 'event_detail_refreshed',

  // Challenges
  tap_select_challenge: 'tap_select_challenge',
  tap_submit_challenge: 'tap_submit_challenge',
  tap_photo_challenge_camera: 'tap_photo_challenge_camera',
  tap_quiz_challenge_vote: 'tap_quiz_challenge_vote',
  tap_quiz_challenge_submit: 'tap_quiz_challenge_submit',

  // Gallery
  tap_open_gallery: 'tap_open_gallery',
  tap_select_photo_from_gallery: 'tap_select_photo_from_gallery',

  // Sheets
  open_share_sheet: 'open_share_sheet',
  open_join_event_sheet: 'open_join_event_sheet',
  open_create_event_sheet: 'open_create_event_sheet',
  create_event_submitted: 'create_event_submitted',
  sin_envolturas_events_listed: 'sin_envolturas_events_listed',
  sin_envolturas_event_imported: 'sin_envolturas_event_imported',
  event_updated: 'event_updated',
  event_host_invite_sent: 'event_host_invite_sent',
  event_host_removed: 'event_host_removed',
  create_event_purchase_unavailable: 'create_event_purchase_unavailable',
  create_event_purchase_started: 'create_event_purchase_started',
  create_event_purchase_succeeded: 'create_event_purchase_succeeded',
  create_event_purchase_cancelled: 'create_event_purchase_cancelled',
  create_event_purchase_failed: 'create_event_purchase_failed',
  create_event_prices_unavailable: 'create_event_prices_unavailable',
  /** Any RevenueCat/store failure reported by the purchases adapter. */
  purchases_error: 'purchases_error',
  /** Once per app launch: purchases setup snapshot (keys present, native module, offering). */
  purchases_status: 'purchases_status',
  open_create_challenge_sheet: 'open_create_challenge_sheet',

  // QR & Join
  tap_scan_qr: 'tap_scan_qr',
  tap_enter_event_code: 'tap_enter_event_code',

  // Profile & Settings
  tap_profile_avatar: 'tap_profile_avatar',
  tap_change_avatar: 'tap_change_avatar',
  tap_edit_profile: 'tap_edit_profile',
  tap_logout: 'tap_logout',

  // Content Actions
  tap_copy_link: 'tap_copy_link',
  tap_share: 'tap_share',
  tap_edit: 'tap_edit',
  tap_delete: 'tap_delete',

  // Reactions & Input
  tap_reaction: 'tap_reaction',
  text_input_submit: 'text_input_submit',

  // Quiz & Answers
  tap_save_answer: 'tap_save_answer',
  tap_answer_edit: 'tap_answer_edit',
  tap_change_answer: 'tap_change_answer',
  tap_question_change: 'tap_question_change',

  // Settings & Preferences
  toggle_public_list: 'toggle_public_list',
  toggle_option: 'toggle_option',
  tap_select_chip: 'tap_select_chip',
  tap_select_zoom_chip: 'tap_select_zoom_chip',
  tap_select_suggestion: 'tap_select_suggestion',

  // Map & Location
  tap_select_map_app: 'tap_select_map_app',
  tap_open_map: 'tap_open_map',

  // Share & Social
  tap_share_event: 'tap_share_event',
  tap_copy_qr_code: 'tap_copy_qr_code',
  share_sheet_closed: 'share_sheet_closed',

  // Upload & Media
  upload_sheet_closed: 'upload_sheet_closed',
  tap_discard_preview: 'tap_discard_preview',
  tap_confirm_action: 'tap_confirm_action',

  // Error Handling
  tap_retry: 'tap_retry',
  tap_resend: 'tap_resend',
  error_occurred: 'error_occurred',

  // Notifications & Alerts
  tap_notification: 'tap_notification',

  // Carousel & Slides
  tap_carousel_slide: 'tap_carousel_slide',

  // Search & Filters
  tap_search_input: 'tap_search_input',
  text_search_submit: 'text_search_submit',

  // Banners & Promotional
  tap_banner: 'tap_banner',

  // Composing Content
  tap_open_composer: 'tap_open_composer',
  tap_composer_idle: 'tap_composer_idle',

  // Progress Tracking
  camera_progress_pause: 'camera_progress_pause',
  camera_progress_resume: 'camera_progress_resume',

  // Modals & Dialogs
  modal_opened: 'modal_opened',
  modal_closed: 'modal_closed',
  tap_close_modal: 'tap_close_modal',
  tap_open_participants: 'tap_open_participants',
  tap_open_guests: 'tap_open_guests',
  tap_close_result: 'tap_close_result',

  // Challenge Actions
  tap_create_photo_challenge: 'tap_create_photo_challenge',
  tap_create_quiz_challenge: 'tap_create_quiz_challenge',
  tap_challenge_edit: 'tap_challenge_edit',
  tap_challenge_delete: 'tap_challenge_delete',

  // Media Selection
  tap_pick_from_camera: 'tap_pick_from_camera',
  tap_pick_from_gallery: 'tap_pick_from_gallery',
  tap_add_photo: 'tap_add_photo',
  tap_discard_photo: 'tap_discard_photo',

  // Share Confirmation
  tap_share_confirm: 'tap_share_confirm',
  tap_share_confirm_press: 'tap_share_confirm_press',

  // QR Code
  tap_download_qr: 'tap_download_qr',
  tap_download_app: 'tap_download_app',

  // Navigation within screens
  tap_next: 'tap_next',
  tap_previous: 'tap_previous',
  tap_go_to_profile: 'tap_go_to_profile',

  // FAB Actions
  tap_fab: 'tap_fab',

  // Permissions
  tap_allow_permission: 'tap_allow_permission',

  // Card/List Actions
  tap_card: 'tap_card',
  tap_list_item: 'tap_list_item',

  // Result Actions
  tap_result_action: 'tap_result_action',
  tap_finish_result: 'tap_finish_result',

  // Sheet Close Events
  join_event_sheet_closed: 'join_event_sheet_closed',
  create_challenge_sheet_closed: 'create_challenge_sheet_closed',

  // Form Actions
  form_submit: 'form_submit',
  form_clear: 'form_clear',
  form_text_change: 'form_text_change',

  // Confirmation
  action_confirmed: 'action_confirmed',
  action_cancelled: 'action_cancelled',

  // Long Press
  long_press: 'long_press',

  // Text Editing
  text_edit_changed: 'text_edit_changed',
  text_edit_finished: 'text_edit_finished',

  // Suggestion Selection
  tap_suggestion_from_list: 'tap_suggestion_from_list',

  // Ranking
  tap_open_ranking: 'tap_open_ranking',
  tap_ranking_item: 'tap_ranking_item',

  // Reaction Interactions
  tap_add_reaction: 'tap_add_reaction',

  // Authentication Events
  auth_screen_viewed: 'auth_screen_viewed',
  auth_login_screen_viewed: 'auth_login_screen_viewed',
  auth_verify_code_screen_viewed: 'auth_verify_code_screen_viewed',
  auth_email_entered: 'auth_email_entered',
  auth_email_changed: 'auth_email_changed',
  auth_login_code_requested: 'auth_login_code_requested',
  auth_login_code_request_success: 'auth_login_code_request_success',
  auth_login_code_request_failed: 'auth_login_code_request_failed',
  auth_verify_code_entered: 'auth_verify_code_entered',
  auth_verify_code_digit_changed: 'auth_verify_code_digit_changed',
  auth_verify_code_submitted: 'auth_verify_code_submitted',
  auth_verify_code_success: 'auth_verify_code_success',
  auth_verify_code_failed: 'auth_verify_code_failed',
  auth_verify_code_too_many_attempts: 'auth_verify_code_too_many_attempts',
  auth_verify_code_expired: 'auth_verify_code_expired',
  auth_resend_code_requested: 'auth_resend_code_requested',
  auth_resend_code_success: 'auth_resend_code_success',
  auth_resend_code_failed: 'auth_resend_code_failed',
  auth_resend_code_rate_limited: 'auth_resend_code_rate_limited',
  auth_login_success: 'auth_login_success',
  auth_login_failed: 'auth_login_failed',
  auth_logout: 'auth_logout',
  auth_logout_requested: 'auth_logout_requested',
  auth_session_started: 'auth_session_started',
  auth_session_ended: 'auth_session_ended',
  auth_session_expired: 'auth_session_expired',
  auth_credentials_stored: 'auth_credentials_stored',
  auth_credentials_cleared: 'auth_credentials_cleared',
  auth_invalid_email: 'auth_invalid_email',
  auth_invalid_code: 'auth_invalid_code',
  auth_error_occurred: 'auth_error_occurred',
} as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];
