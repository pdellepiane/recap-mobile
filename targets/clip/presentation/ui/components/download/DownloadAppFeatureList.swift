import SwiftUI

struct DownloadAppFeatureList: View {
  private let rows: [(icon: String, text: String)] = [
    ("heart-icon", ClipStrings.downloadFeatureLikes),
    ("camera-icon", ClipStrings.downloadFeatureChallenges),
    ("download-icon", ClipStrings.downloadFeatureSave),
  ]

  var body: some View {
    VStack(alignment: .leading, spacing: AppTheme.DownloadMetrics.featureRowGap) {
      ForEach(rows, id: \.icon) { row in
        DownloadAppFeatureRow(iconName: row.icon, text: row.text)
      }
    }
    .padding(.leading, AppTheme.DownloadMetrics.featureLeading)
    .padding(.trailing, AppTheme.DownloadMetrics.horizontalInset)
    .frame(maxWidth: .infinity, alignment: .leading)
  }
}

private struct DownloadAppFeatureRow: View {
  let iconName: String
  let text: String

  var body: some View {
    HStack(alignment: .center, spacing: AppTheme.DownloadMetrics.featureIconTextGap) {
      Image(iconName)
        .renderingMode(.template)
        .resizable()
        .scaledToFit()
        .frame(
          width: AppTheme.DownloadMetrics.featureIconGlyph,
          height: AppTheme.DownloadMetrics.featureIconGlyph
        )
        .foregroundColor(.white)
        .frame(
          width: AppTheme.DownloadMetrics.featureIconSize,
          height: AppTheme.DownloadMetrics.featureIconSize
        )
        .background(Circle().fill(AppTheme.DownloadMetrics.featureIconFill))

      Text(text)
        .font(AppTheme.Typography.medium(20))
        .foregroundColor(AppTheme.Colors.textPrimary)
        .lineSpacing(3)
        .lineLimit(2)
        .fixedSize(horizontal: false, vertical: true)
        .frame(
          maxWidth: AppTheme.DownloadMetrics.featureTextWidth,
          alignment: .leading
        )
    }
  }
}
