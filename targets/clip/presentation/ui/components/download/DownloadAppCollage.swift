import SwiftUI

struct DownloadAppCollage: View {
  let coverImageUrl: String?

  var body: some View {
    ZStack {
      backgroundCircles
      purpleDecor
      sparkles
      photoCard
      challengeListImage
      limeDotGrid
    }
    .frame(maxWidth: .infinity)
    .frame(height: AppTheme.DownloadMetrics.collageHeight)
  }

  private var backgroundCircles: some View {
    ZStack {
      Circle()
        .fill(Color.white.opacity(0.045))
        .frame(width: 168, height: 168)
        .offset(x: -148, y: 28)
      Circle()
        .fill(Color.white.opacity(0.04))
        .frame(width: 110, height: 110)
        .offset(x: 158, y: -78)
      Circle()
        .fill(Color.white.opacity(0.035))
        .frame(width: 140, height: 140)
        .offset(x: 150, y: 118)
    }
    .allowsHitTesting(false)
  }

  private var purpleDecor: some View {
    Image("download-decor-purple")
      .resizable()
      .scaledToFit()
      .frame(width: 78, height: 78)
      .rotationEffect(.degrees(-18))
      .offset(x: -128, y: -108)
      .allowsHitTesting(false)
  }

  private var sparkles: some View {
    ZStack {
      Image(systemName: "sparkle")
        .font(.system(size: 34, weight: .bold))
        .foregroundColor(AppTheme.DownloadMetrics.sparkle)
        .offset(x: -96, y: -118)
      Image(systemName: "sparkle")
        .font(.system(size: 22, weight: .bold))
        .foregroundColor(AppTheme.DownloadMetrics.sparkle)
        .offset(x: 118, y: -102)
    }
    .allowsHitTesting(false)
  }

  private var photoCard: some View {
    ZStack(alignment: .topTrailing) {
      photoImage
        .frame(
          width: AppTheme.DownloadMetrics.photoWidth,
          height: AppTheme.DownloadMetrics.photoHeight
        )
        .clipped()
        .clipShape(
          RoundedRectangle(cornerRadius: AppTheme.DownloadMetrics.photoRadius, style: .continuous)
        )

      HStack(spacing: 5) {
        Text(ClipStrings.downloadLikesCount)
          .font(AppTheme.Typography.signikaSemiBold(16))
        Image(systemName: "heart")
          .font(.system(size: 15, weight: .medium))
      }
      .foregroundColor(.white)
      .shadow(color: .black.opacity(0.35), radius: 4, y: 1)
      .padding(.top, 14)
      .padding(.trailing, 14)
    }
    .rotationEffect(.degrees(AppTheme.DownloadMetrics.photoRotation))
    .shadow(color: .black.opacity(0.45), radius: 16, y: 10)
    .offset(x: 36, y: -8)
  }

  @ViewBuilder
  private var photoImage: some View {
    if let coverImageUrl, let url = URL(string: coverImageUrl) {
      AsyncImage(url: url) { phase in
        switch phase {
        case .success(let image):
          image.resizable().scaledToFill()
        default:
          AppTheme.Colors.backgroundElevated
        }
      }
    } else {
      AppTheme.Colors.backgroundElevated
    }
  }

  private var challengeListImage: some View {
    Image("challenge-list")
      .resizable()
      .scaledToFit()
      .frame(width: AppTheme.DownloadMetrics.challengeListWidth)
      .rotationEffect(.degrees(-8))
      .shadow(color: .black.opacity(0.35), radius: 10, y: 6)
      .offset(x: -48, y: 70)
      .zIndex(1)
      .allowsHitTesting(false)
  }

  private var limeDotGrid: some View {
    let size = AppTheme.DownloadMetrics.limeDotSize
    let gap = AppTheme.DownloadMetrics.limeDotGap
    return VStack(spacing: gap) {
      ForEach(0..<2, id: \.self) { _ in
        HStack(spacing: gap) {
          ForEach(0..<3, id: \.self) { _ in
            Circle()
              .fill(AppTheme.DownloadMetrics.limeDot)
              .frame(width: size, height: size)
          }
        }
      }
    }
    .offset(x: 128, y: 86)
    .allowsHitTesting(false)
  }
}
