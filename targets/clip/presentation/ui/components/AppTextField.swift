import SwiftUI

struct AppTextField: View {
  let placeholder: String
  @Binding var text: String

  var isFocused: FocusState<Bool>.Binding? = nil
  var textContentType: UITextContentType? = nil
  var autocapitalization: TextInputAutocapitalization = .never
  var isAutocorrectionDisabled: Bool = true
  var submitLabel: SubmitLabel = .done
  var onSubmit: () -> Void = {}

  @FocusState private var localFocus: Bool

  var body: some View {
    styledField
      .focused(isFocused ?? $localFocus)
      .textContentType(textContentType)
      .textInputAutocapitalization(autocapitalization)
      .autocorrectionDisabled(isAutocorrectionDisabled)
      .submitLabel(submitLabel)
      .onSubmit(onSubmit)
  }

  private var styledField: some View {
    TextField(
      "",
      text: $text,
      prompt: Text(placeholder)
        .font(AppTheme.Typography.signikaLight(16))
        .foregroundColor(AppTheme.Colors.textPrimary)
    )
    .font(AppTheme.Typography.signikaLight(16))
    .lineSpacing(AppTheme.TextFieldMetrics.lineSpacing)
    .foregroundColor(AppTheme.Colors.textPrimary)
    .accentColor(AppTheme.Colors.textPrimary)
    .padding(.horizontal, AppTheme.TextFieldMetrics.horizontalPadding)
    .padding(.vertical, AppTheme.TextFieldMetrics.verticalPadding)
    .frame(minHeight: AppTheme.TextFieldMetrics.minHeight)
    .frame(maxWidth: .infinity, alignment: .leading)
    .overlay(
      RoundedRectangle(cornerRadius: AppTheme.TextFieldMetrics.cornerRadius)
        .strokeBorder(AppTheme.Colors.textPrimary, lineWidth: 1)
    )
  }
}
