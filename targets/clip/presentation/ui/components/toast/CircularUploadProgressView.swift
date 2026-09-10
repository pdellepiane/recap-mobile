import SwiftUI

struct CircularUploadProgressView: View {
  let progress: Int

  @State private var displayedProgress = 0
  @State private var tickerTask: Task<Void, Never>?

  private var clampedDisplayed: Double {
    Double(min(max(displayedProgress, 0), 100)) / 100
  }

  var body: some View {
    ZStack {
      Circle()
        .fill(AppTheme.Colors.uploadProgressTrack)

      Circle()
        .stroke(AppTheme.Colors.white20, lineWidth: AppTheme.UploadToastMetrics.progressLineWidth)

      Circle()
        .trim(from: 0, to: clampedDisplayed)
        .stroke(
          AppTheme.Colors.brandPrimary,
          style: StrokeStyle(
            lineWidth: AppTheme.UploadToastMetrics.progressLineWidth,
            lineCap: .round
          )
        )
        .rotationEffect(.degrees(-90))

      Text("\(min(max(displayedProgress, 0), 100))")
        .font(.system(size: 14, weight: .semibold))
        .foregroundColor(AppTheme.Colors.textPrimary)
        .monospacedDigit()
    }
    .frame(
      width: AppTheme.UploadToastMetrics.progressSize,
      height: AppTheme.UploadToastMetrics.progressSize
    )
    .animation(.easeOut(duration: 0.12), value: displayedProgress)
    .onAppear(perform: startTicker)
    .onDisappear {
      tickerTask?.cancel()
      tickerTask = nil
    }
    .onChange(of: progress) { newValue in
      applyExternalProgress(newValue)
    }
  }

  private func startTicker() {
    applyExternalProgress(progress)
    guard progress < 90 else { return }
    tickerTask?.cancel()
    tickerTask = Task { @MainActor in
      let frames = 18
      for frame in 1...frames {
        if Task.isCancelled { return }
        let next = Int((90.0 * Double(frame) / Double(frames)).rounded())
        displayedProgress = max(displayedProgress, next)
        try? await Task.sleep(nanoseconds: 45_000_000)
      }
    }
  }

  private func applyExternalProgress(_ value: Int) {
    let clamped = min(max(value, 0), 100)
    if clamped >= 100 {
      tickerTask?.cancel()
      tickerTask = nil
      displayedProgress = 100
      return
    }
    displayedProgress = max(displayedProgress, min(clamped, 90))
  }
}
