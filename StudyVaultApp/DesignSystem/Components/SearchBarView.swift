import SwiftUI

struct SearchBarView: View {
    @Binding var text: String
    var placeholder: String = "Rechercher un document..."
    var showsFilterButton: Bool = true
    var onFilterTap: (() -> Void)? = nil

    @FocusState private var isFocused: Bool

    var body: some View {
        HStack(spacing: SVSpacing.md) {
            Image(systemName: "magnifyingglass")
                .font(.system(size: 16, weight: .medium))
                .foregroundStyle(Color.svTextSecondary)
                .accessibilityHidden(true)

            TextField(placeholder, text: $text)
                .font(.svBody)
                .foregroundStyle(Color.svTextPrimary)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .submitLabel(.search)
                .focused($isFocused)
                .accessibilityLabel("Recherche")

            if !text.isEmpty {
                Button {
                    text = ""
                } label: {
                    Image(systemName: "xmark.circle.fill")
                        .font(.system(size: 16))
                        .foregroundStyle(Color.svTextSecondary)
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Effacer la recherche")
            }

            if showsFilterButton {
                Button {
                    onFilterTap?()
                } label: {
                    Image(systemName: "slider.horizontal.3")
                        .font(.system(size: 16, weight: .medium))
                        .foregroundStyle(Color.svTextSecondary)
                        .frame(width: 32, height: 32)
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Filtres")
            }
        }
        .padding(.horizontal, SVSpacing.lg)
        .padding(.vertical, 14)
        .background(Color.svSurface)
        .clipShape(RoundedRectangle(cornerRadius: SVRadius.lg, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: SVRadius.lg, style: .continuous)
                .stroke(isFocused ? Color.svAccent.opacity(0.45) : Color.svBorder, lineWidth: 1)
        )
    }
}

#Preview {
    struct PreviewHost: View {
        @State private var text = ""
        var body: some View {
            VStack(spacing: 16) {
                SearchBarView(text: $text)
                SearchBarView(text: .constant("TD C++"))
            }
            .padding()
            .background(Color.svBackground)
        }
    }
    return PreviewHost()
}
