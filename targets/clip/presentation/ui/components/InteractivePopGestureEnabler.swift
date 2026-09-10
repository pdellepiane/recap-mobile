import SwiftUI
import UIKit

/// Restores the interactive pop (edge swipe) gesture when the navigation bar back button is hidden.
struct InteractivePopGestureEnabler: UIViewControllerRepresentable {
  func makeUIViewController(context: Context) -> UIViewController {
    Controller()
  }

  func updateUIViewController(_ uiViewController: UIViewController, context: Context) {}

  private final class Controller: UIViewController, UIGestureRecognizerDelegate {
    private weak var originalDelegate: UIGestureRecognizerDelegate?

    override func viewDidAppear(_ animated: Bool) {
      super.viewDidAppear(animated)
      guard let navigationController,
            let gesture = navigationController.interactivePopGestureRecognizer
      else { return }
      originalDelegate = gesture.delegate
      gesture.delegate = self
      gesture.isEnabled = navigationController.viewControllers.count > 1
    }

    override func viewWillDisappear(_ animated: Bool) {
      super.viewWillDisappear(animated)
      navigationController?.interactivePopGestureRecognizer?.delegate = originalDelegate
    }

    func gestureRecognizerShouldBegin(_ gestureRecognizer: UIGestureRecognizer) -> Bool {
      (navigationController?.viewControllers.count ?? 0) > 1
    }
  }
}
