import SwiftUI

struct SVScaleButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.985 : 1)
            .opacity(configuration.isPressed ? 0.92 : 1)
            .animation(.easeOut(duration: 0.15), value: configuration.isPressed)
    }
}

struct PrimaryButton: View {
    let title: String
    var systemImage: String? = nil
    var trailingSystemImage: String? = "chevron.right"
    var isLoading: Bool = false
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: SVSpacing.sm) {
                if let systemImage {
                    Image(systemName: systemImage)
                        .font(.system(.headline, design: .default).weight(.semibold))
                }

                Text(title)
                    .font(.svButton)

                if isLoading {
                    ProgressView()
                        .tint(.white)
                } else if let trailingSystemImage {
                    Image(systemName: trailingSystemImage)
                        .font(.system(.headline, design: .default).weight(.semibold))
                }
            }
            .foregroundStyle(.white)
            .frame(maxWidth: .infinity)
            .frame(minHeight: 56)
            .padding(.horizontal, SVSpacing.lg)
            .background(Color.svPrimary)
            .clipShape(RoundedRectangle(cornerRadius: SVRadius.md, style: .continuous))
        }
        .buttonStyle(SVScaleButtonStyle())
        .disabled(isLoading)
        .opacity(isLoading ? 0.85 : 1)
        .accessibilityLabel(title)
    }
}

#Preview {
    VStack(spacing: 16) {
        PrimaryButton(title: "Commencer", action: {})
        PrimaryButton(title: "Importer", trailingSystemImage: nil, action: {})
    }
    .padding()
    .background(Color.svBackground)
}
