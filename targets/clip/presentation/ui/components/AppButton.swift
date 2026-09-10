import SwiftUI

struct AppButton: View {
  let text: String
  let action: () -> Void

  var isLoading: Bool = false
  var isDisabled: Bool = false
  var prefixAssetIcon: String? = nil
  var suffixAssetIcon: String? = nil
  var variant: Variant = .primary
  var accessibilityLabel: String = ""
  var trackingEvent: String? = nil
  var trackingWhat: String = ""
  var trackingWhy: String = "user_tap"
  var trackingExtras: [String: Any] = [:]
  
  enum Variant {
    case primary        // Lime green accent, full width
    case secondary      // Gray/transparent, full width
    case danger         // Error red, full width
    case small          // Compact upload-style button
    case ghost          // Black background with white text, compact
  }

  var body: some View {
    Button(action: {
      if let trackingEvent {
        ClipMixpanelClient.shared.trackEvent(
          trackingEvent,
          what: trackingWhat.isEmpty ? text : trackingWhat,
          why: trackingWhy,
          extras: trackingExtras
        )
      }
      action()
    }) {
      HStack(spacing: 8) {
        if prefixAssetIcon != nil {
          if isLoading {
            ProgressView()
              .progressViewStyle(.circular)
              .tint(foregroundColor)
          } else if let prefixAssetIcon {
            Image(prefixAssetIcon)
              .renderingMode(.template)
              .resizable()
              .scaledToFit()
              .frame(width: 20, height: 20)
          }
        }

        Text(text)
          .font(AppTheme.Typography.bold(18))
          
        if let suffixAssetIcon, !isLoading {
          Image(suffixAssetIcon)
              .renderingMode(.template)
              .resizable()
              .scaledToFit()
              .frame(width: AppTheme.PreviewMetrics.uploadArrowSize, height: AppTheme.PreviewMetrics.uploadArrowSize)
        }
      }
      .frame(maxWidth: variant == .small || variant == .ghost ? AppTheme.PreviewMetrics.uploadButtonMinWidth : .infinity, minHeight: variant == .small || variant == .ghost ? AppTheme.PreviewMetrics.uploadButtonHeight : 64)
      .padding(.horizontal, AppTheme.PreviewMetrics.uploadButtonHorizontalPadding)
      .foregroundColor(foregroundColor)
      .background(
        RoundedRectangle(
          cornerRadius: AppTheme.PreviewMetrics.uploadButtonCornerRadius,
          style: .continuous
        )
        .fill(backgroundColor)
      )
    }
    .buttonStyle(AppButtonPressedStyle())
    .disabled(isDisabled || isLoading)
    .accessibilityLabel(accessibilityLabel)
  }

  private var foregroundColor: Color {
    if isDisabled || isLoading {
      return AppTheme.Colors.textDisabled
    }

    switch variant {
    case .primary, .small:
      return AppTheme.Colors.backgroundPrimary
    case .secondary:
      return AppTheme.Colors.textPrimary
    case .danger:
      return AppTheme.Colors.textPrimary
    case .ghost:
      return .white
    }
  }

  private var backgroundColor: Color {
    if isDisabled || isLoading {
      return AppTheme.Colors.backgroundElevated
    }

    switch variant {
    case .primary, .small:
      return AppTheme.Colors.accentPrimary
    case .secondary:
      return AppTheme.Colors.white20
    case .danger:
      return AppTheme.Colors.errorColor
    case .ghost:
      return .black
    }
  }
}

struct AppButtonPressedStyle: ButtonStyle {
  func makeBody(configuration: Configuration) -> some View {
    configuration.label
      .opacity(configuration.isPressed ? 0.82 : 1)
  }
}