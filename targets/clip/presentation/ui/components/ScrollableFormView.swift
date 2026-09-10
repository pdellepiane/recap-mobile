import SwiftUI

struct ScrollableFormView<Content: View>: View {
  @FocusState.Binding var isNameFieldFocused: Bool
  let scrollAnchorId: String
  let content: () -> Content

  var body: some View {
    GeometryReader { geo in
    ScrollViewReader { proxy in
      ScrollView(.vertical, showsIndicators: false) {
        content()
          .frame(maxWidth: .infinity, minHeight: geo.size.height, alignment: .top)
          .onTapGesture {
            isNameFieldFocused = false
          }
      }
      .scrollDismissesKeyboard(.interactively)
      .landingScrollBounce()
      .onChange(of: isNameFieldFocused) { isFocused in
        guard isFocused else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) {
          withAnimation(.easeOut(duration: 0.25)) {
            proxy.scrollTo(scrollAnchorId, anchor: .bottom)
          }
        }
      }
    }
    }
    .background(AppTheme.Colors.backgroundPrimary.ignoresSafeArea())
  }
}

private extension View {
  @ViewBuilder
  func landingScrollBounce() -> some View {
    if #available(iOS 16.4, *) {
      scrollBounceBehavior(.always)
    } else {
      self
    }
  }
}
