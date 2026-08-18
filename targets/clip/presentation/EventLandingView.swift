import SwiftUI

private extension ClipEvent {
  var hostedByLine: String {
    let names = ownerNames.joined(separator: ", ")
    return names.isEmpty ? ClipStrings.badge : "\(ClipStrings.hostedByPrefix) \(names)"
  }
}

struct EventLandingView: View {
  @EnvironmentObject private var session: ClipSessionController
  @State private var name = ""

  var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: 16) {
        Text(ClipStrings.badge)
          .font(.caption.weight(.semibold))
          .foregroundStyle(.orange)

        if session.isLoading && session.event == nil {
          ProgressView().tint(.white).frame(maxWidth: .infinity).padding(.top, 40)
        } else if let event = session.event {
          Text(event.title)
            .font(.largeTitle.weight(.bold))
            .foregroundStyle(.white)

          Text(event.hostedByLine)
            .font(.subheadline)
            .foregroundStyle(.white.opacity(0.65))

          if event.isFinished {
            Text(ClipStrings.finishedBody)
              .foregroundStyle(.white.opacity(0.8))
            Button(ClipStrings.viewGallery) {
              session.goToGallery()
            }
            .buttonStyle(ClipPrimaryButtonStyle())
          } else {
            Text(ClipStrings.joinBody)
              .foregroundStyle(.white.opacity(0.8))

            TextField(ClipStrings.namePlaceholder, text: $name)
              .textInputAutocapitalization(.words)
              .autocorrectionDisabled()
              .padding(14)
              .background(Color.white.opacity(0.08), in: RoundedRectangle(cornerRadius: 12))
              .foregroundStyle(.white)

            Button {
              Task { await session.join(name: name) }
            } label: {
              if session.isLoading {
                Text(ClipStrings.joining)
              } else {
                Text(ClipStrings.joinButton)
              }
            }
            .buttonStyle(ClipPrimaryButtonStyle())
            .disabled(session.isLoading)
          }
        } else {
          Text(session.errorMessage ?? ClipStrings.eventNotFound)
            .foregroundStyle(.white.opacity(0.85))
        }

        if let error = session.errorMessage, session.event != nil {
          Text(error)
            .font(.footnote)
            .foregroundStyle(.red.opacity(0.9))
        }
      }
      .padding(24)
    }
  }
}

struct ClipPrimaryButtonStyle: ButtonStyle {
  func makeBody(configuration: Configuration) -> some View {
    configuration.label
      .font(.headline)
      .frame(maxWidth: .infinity)
      .padding(.vertical, 14)
      .foregroundStyle(.black)
      .background(Color.orange.opacity(configuration.isPressed ? 0.75 : 1), in: RoundedRectangle(cornerRadius: 14))
  }
}
