import SwiftUI

struct SectionHeader: View {
    let title: String
    var actionTitle: String? = "Tout voir"
    var action: (() -> Void)? = nil

    var body: some View {
        HStack(alignment: .firstTextBaseline) {
            Text(title)
                .font(.svTitle)
                .foregroundStyle(Color.svTextPrimary)

            Spacer(minLength: SVSpacing.md)

            if let actionTitle {
                Button {
                    action?()
                } label: {
                    HStack(spacing: 4) {
                        Text(actionTitle)
                            .font(.svSubheadline.weight(.medium))
                        Image(systemName: "chevron.right")
                            .font(.caption.weight(.semibold))
                    }
                    .foregroundStyle(Color.svTextSecondary)
                }
                .buttonStyle(.plain)
                .disabled(action == nil)
                .opacity(action == nil ? 0.9 : 1)
                .accessibilityLabel("\(actionTitle) — \(title)")
            }
        }
    }
}

#Preview {
    VStack(spacing: 20) {
        SectionHeader(title: "Vos modules")
        SectionHeader(title: "Récents", action: {})
    }
    .padding()
    .background(Color.svBackground)
}
