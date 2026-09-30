  import Foundation

enum ClipStrings {
  static var logout: String { ClipL10n.t("clip.logout") }
  static var switchCamera: String { ClipL10n.t("clip.switchCamera") }
  static var flash: String { ClipL10n.t("clip.flash") }
  static let nameMinCharacters = 2
  static var close: String { ClipL10n.t("clip.close") }
  static var gallery: String { ClipL10n.t("clip.gallery") }
  static var badge: String { ClipL10n.t("clip.badge") }
  static var waitingTitle: String { ClipL10n.t("clip.waitingTitle") }
  static var waitingBody: String { ClipL10n.t("clip.waitingBody") }
  static var qaSkipLive: String { ClipL10n.t("clip.qaSkipLive") }
  static var qaSkipFinished: String { ClipL10n.t("clip.qaSkipFinished") }
  static var joinBody: String { ClipL10n.t("clip.joinBody") }
  static var finishedBody: String { ClipL10n.t("clip.finishedBody") }
  static var namePlaceholder: String { ClipL10n.t("clip.namePlaceholder") }
  static var nameRequired: String { ClipL10n.t("clip.nameRequired") }
  static var joinButton: String { ClipL10n.t("clip.joinButton") }
  static var joining: String { ClipL10n.t("clip.joining") }
  static var viewGallery: String { ClipL10n.t("clip.viewGallery") }
  static var eventNotFound: String { ClipL10n.t("clip.eventNotFound") }
  static var loadError: String { ClipL10n.t("clip.loadError") }
  static var joinError: String { ClipL10n.t("clip.joinError") }
  static var cameraTitle: String { ClipL10n.t("clip.cameraTitle") }
  static var cameraPermission: String { ClipL10n.t("clip.cameraPermission") }
  static var cameraUnavailable: String { ClipL10n.t("clip.cameraUnavailable") }
  static var addPhoto: String { ClipL10n.t("clip.addPhoto") }
  static var myPhotos: String { ClipL10n.t("clip.myPhotos") }
  static var photoUploadSuccess: String { ClipL10n.t("clip.photoUploadSuccess") }
  static var photoUploadError: String { ClipL10n.t("clip.photoUploadError") }
  static var photoCaptureError: String { ClipL10n.t("clip.photoCaptureError") }
  static var photoEncodeError: String { ClipL10n.t("clip.photoEncodeError") }
  static var galleryTitle: String { ClipL10n.t("clip.galleryTitle") }
  static var gallerySubtitle: String { ClipL10n.t("clip.gallerySubtitle") }
  static var galleryEmpty: String { ClipL10n.t("clip.galleryEmpty") }
  static var pendingApproval: String { ClipL10n.t("clip.pendingApproval") }
  static var hostedByPrefix: String { ClipL10n.t("clip.hostedByPrefix") }
  static var openSettings: String { ClipL10n.t("clip.openSettings") }
  static var nameInputPlaceholder: String { ClipL10n.t("clip.nameInputPlaceholder") }
  static var addPhotosButton: String { ClipL10n.t("clip.addPhotosButton") }
  static var takePhoto: String { ClipL10n.t("clip.takePhoto") }
  static var selectFromGallery: String { ClipL10n.t("clip.selectFromGallery") }
  static var addMorePhotos: String { ClipL10n.t("clip.addMorePhotos") }
  static var deletePhoto: String { ClipL10n.t("clip.deletePhoto") }
  static var previewPhoto: String { ClipL10n.t("clip.previewPhoto") }
  static var retakePhoto: String { ClipL10n.t("clip.retakePhoto") }
  static var uploadPhoto: String { ClipL10n.t("clip.uploadPhoto") }
  static var photoUploading: String { ClipL10n.t("clip.photoUploading") }
  static var photoPublished: String { ClipL10n.t("clip.photoPublished") }
  static var photoLabel: String { ClipL10n.t("challenges.photoLabel") }
  static var uploading: String { ClipL10n.t("clip.uploading") }
  static var uploadError: String { ClipL10n.t("clip.uploadError") }
  static var cancel: String { ClipL10n.t("clip.cancel") }

  static var tabAlbum: String { ClipL10n.t("eventDetail.tabAlbum") }
  static var tabChallenges: String { ClipL10n.t("eventDetail.tabChallenges") }
  static func albumTitle(count: Int) -> String {
    ClipL10n.t("eventDetail.albumTitle", ["count": count])
  }
  static var albumEmpty: String { ClipL10n.t("eventDetail.albumEmpty") }
  static var challengesSectionGuest: String { ClipL10n.t("eventDetail.challengesSectionGuest") }
  static var challengesGuestIntro: String { ClipL10n.t("eventDetail.challengesGuestIntro") }
  static var promoBody: String { ClipL10n.t("eventDetail.promoBody") }
  static var seeMore: String { ClipL10n.t("eventDetail.seeMore") }
  static var uploadFirstPhoto: String { ClipL10n.t("eventDetail.uploadFirstPhoto") }
  static var albumLikeA11y: String { ClipL10n.t("eventDetail.albumLikeA11y") }
  static var albumLikeError: String { ClipL10n.t("eventDetail.albumLikeError") }
  static var albumPhotoNotFound: String { ClipL10n.t("eventDetail.albumPhotoNotFound") }
  static func photoA11y(author: String) -> String {
    ClipL10n.t("eventDetail.photoA11y", ["author": author])
  }
  static func challengeNumber(n: Int) -> String {
    ClipL10n.t("challenges.challengeNumberWithColon", ["n": n])
  }
  static func responseCount(_ count: Int) -> String {
    ClipL10n.t("challenges.responseCount", ["count": count])
  }

  static var downloadTitle: String { ClipL10n.t("download.title") }
  static var downloadBrandName: String { ClipL10n.t("download.brandName") }
  static var downloadCta: String { ClipL10n.t("download.cta") }
  static var downloadBack: String { ClipL10n.t("download.back") }
  static var downloadLikesCount: String { ClipL10n.t("download.likesCount") }
  static var downloadFeatureLikes: String { ClipL10n.t("download.featureLikes") }
  static var downloadFeatureChallenges: String { ClipL10n.t("download.featureChallenges") }
  static var downloadFeatureSave: String { ClipL10n.t("download.featureSave") }

  static var liveActivityAppName: String { ClipL10n.t("liveActivity.appName") }
  static var liveActivityBody: String { ClipL10n.t("liveActivity.body") }
  static var liveActivityUploadPhoto: String { ClipL10n.t("liveActivity.uploadPhoto") }
  static func liveActivityGuests(_ count: Int) -> String {
    ClipL10n.t("liveActivity.guests", ["count": count])
  }
  static func liveActivityGuestsOne(_ count: Int) -> String {
    ClipL10n.t("liveActivity.guestsOne", ["count": count])
  }
  static func liveActivityPhotos(_ count: Int) -> String {
    ClipL10n.t("liveActivity.photos", ["count": count])
  }
  static func liveActivityPhotosOne(_ count: Int) -> String {
    ClipL10n.t("liveActivity.photosOne", ["count": count])
  }
}
