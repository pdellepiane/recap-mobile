import SwiftUI

struct CircularUploadProgressView: View {
  let progress: Int

  private var clampedProgress: Double {
    Double(min(max(progress, 0), 100)) / 100
  }

  var body: some View {
    ZStack {
      Circle()
        .fill(AppTheme.Colors.uploadProgressTrack)

      Circle()
        .stroke(AppTheme.Colors.white20, lineWidth: AppTheme.UploadToastMetrics.progressLineWidth)

      Circle()
        .trim(from: 0, to: clampedProgress)
        .stroke(
          AppTheme.Colors.brandPrimary,
          style: StrokeStyle(
            lineWidth: AppTheme.UploadToastMetrics.progressLineWidth,
            lineCap: .round
          )
        )
        .rotationEffect(.degrees(-90))

      Text("\(min(max(progress, 0), 100))")
        .font(.system(size: 14, weight: .semibold))
        .foregroundColor(AppTheme.Colors.textPrimary)
        .monospacedDigit()
    }
    .frame(
      width: AppTheme.UploadToastMetrics.progressSize,
      height: AppTheme.UploadToastMetrics.progressSize
    )
    .animation(.linear(duration: 0.05), value: progress)
  }
}
