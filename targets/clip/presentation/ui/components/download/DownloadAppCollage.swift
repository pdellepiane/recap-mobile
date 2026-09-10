import SwiftUI

struct DownloadAppCollage: View {
  var challenges: [ClipChallenge] = []

  var body: some View {
    ZStack {
      backgroundCircles
      sparkleRight
      blobLeft
      photoCard
      challengeCards
      circlesIcon
    }
    .frame(maxWidth: .infinity)
    .frame(height: AppTheme.DownloadMetrics.collageHeight)
    .allowsHitTesting(false)
  }

  private var backgroundCircles: some View {
    ZStack {
      Circle()
        .fill(Color.white.opacity(0.05))
        .frame(width: 27, height: 27)
        .offset(x: 148, y: 6)
      Circle()
        .fill(Color.white.opacity(0.045))
        .frame(width: 27, height: 27)
        .offset(x: 156, y: -86)
      Circle()
        .fill(Color.white.opacity(0.04))
        .frame(width: 27, height: 27)
        .offset(x: 148, y: 128)
    }
  }

  private var photoCard: some View {
    ZStack(alignment: .topTrailing) {
      Image("download-photo")
        .resizable()
        .scaledToFit()
        .frame(
          width: AppTheme.DownloadMetrics.photoWidth,
          height: AppTheme.DownloadMetrics.photoHeight
        )
        .shadow(color: .black.opacity(0.38), radius: 14, y: 8)

      Image("download-photo-like")
        .resizable()
        .scaledToFit()
        .frame(width: AppTheme.DownloadMetrics.likeWidth)
        .padding(.top, AppTheme.DownloadMetrics.likeTopPadding)
        .padding(.trailing, AppTheme.DownloadMetrics.likeTrailingPadding)
    }
    .offset(x: 22, y: -8)
  }

  private var blobLeft: some View {
    Image("download-icon-1")
      .resizable()
      .scaledToFit()
      .frame(width: AppTheme.DownloadMetrics.blobWidth)
      .offset(x: -132, y: -108)
  }

  private var sparkleRight: some View {
    Image("download-icon-2")
      .resizable()
      .scaledToFit()
      .frame(width: AppTheme.DownloadMetrics.sparkleWidth)
      .offset(x: 146, y: -135)
  }

  private var challengeCards: some View {
    Group {
      if challenges.count > 1 {
        EventDetailChallengesList(
          challenges: challenges,
          onChallengePress: { _ in },
          presentation: .downloadCollage
        )
      } else {
        Image("download-icon-3")
          .resizable()
          .scaledToFit()
          .frame(width: AppTheme.DownloadMetrics.challengeListWidth)
      }
    }
    .offset(x: -72, y: 58)
  }

  private var circlesIcon: some View {
    Image("download-circles-icon")
      .resizable()
      .scaledToFit()
      .frame(width: AppTheme.DownloadMetrics.circlesIconWidth)
      .offset(x: 128, y: 96)
  }
}
