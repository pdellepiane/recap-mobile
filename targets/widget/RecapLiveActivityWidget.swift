import ActivityKit
import SwiftUI
import WidgetKit

enum RecapLiveActivityFactory {
  static func configuration() -> ActivityConfiguration<RecapLiveActivityAttributes> {
    ActivityConfiguration(for: RecapLiveActivityAttributes.self) { context in
      lockScreen(context: context)
        .activityBackgroundTint(RecapLiveActivityTheme.background)
        .activitySystemActionForegroundColor(RecapLiveActivityTheme.textPrimary)
    } dynamicIsland: { context in
      DynamicIsland {
        DynamicIslandExpandedRegion(.leading, priority: 1) {
          HStack(spacing: 8) {
            RecapLiveActivityLogoMark(size: 34)
            VStack(alignment: .leading, spacing: 1) {
              Text(context.state.appName)
                .font(.system(size: 14, weight: .semibold))
                .foregroundStyle(RecapLiveActivityTheme.textPrimary)
                .lineLimit(1)
              Text(context.state.eventTitle)
                .font(.system(size: 12, weight: .regular))
                .foregroundStyle(RecapLiveActivityTheme.textSecondary)
                .lineLimit(1)
            }
          }
        }
        DynamicIslandExpandedRegion(.trailing) {
          RecapLiveActivityCameraButton(
            eventId: context.attributes.eventId,
            eventTitle: context.state.eventTitle,
            cameraURL: context.state.cameraURL,
            style: .expanded(title: context.state.uploadTitle)
          )
          .padding(.trailing, 4)
        }
      } compactLeading: {
        RecapLiveActivityLogoMark(size: 22)
      } compactTrailing: {
        RecapLiveActivityCameraButton(
          eventId: context.attributes.eventId,
          eventTitle: context.state.eventTitle,
          cameraURL: context.state.cameraURL,
          style: .island
        )
      } minimal: {
        RecapLiveActivityLogoMark(size: 20)
      }
      .widgetURL(RecapLiveActivityURL.event(id: context.attributes.eventId, eventURL: context.state.eventURL))
    }
  }

  @ViewBuilder
  static func lockScreen(context: ActivityViewContext<RecapLiveActivityAttributes>) -> some View {
    if #available(iOSApplicationExtension 18.0, *) {
      RecapLiveActivityLockScreenFamilyView(context: context)
    } else {
      RecapLiveActivityExpandedView(state: context.state, eventId: context.attributes.eventId)
        .widgetURL(RecapLiveActivityURL.event(id: context.attributes.eventId, eventURL: context.state.eventURL))
    }
  }
}

struct RecapLiveActivityWidget: Widget {
  var body: some WidgetConfiguration {
    RecapLiveActivityFactory.configuration()
  }
}

@available(iOSApplicationExtension 18.0, *)
private struct RecapLiveActivityLockScreenFamilyView: View {
  @Environment(\.activityFamily) private var activityFamily
  let context: ActivityViewContext<RecapLiveActivityAttributes>

  var body: some View {
    Group {
      if activityFamily == .small {
        RecapLiveActivityCompactView(state: context.state, eventId: context.attributes.eventId)
      } else {
        RecapLiveActivityExpandedView(state: context.state, eventId: context.attributes.eventId)
      }
    }
    .widgetURL(RecapLiveActivityURL.event(id: context.attributes.eventId, eventURL: context.state.eventURL))
  }
}
