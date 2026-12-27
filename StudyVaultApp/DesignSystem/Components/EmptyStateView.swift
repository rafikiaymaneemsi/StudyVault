import SwiftUI

struct EmptyStateView: View {
    let icon: String
    let title: String
    let message: String
    var actionTitle: String? = nil
    var action: (() -> Void)? = nil

    var body: some View {
        VStack(spacing: SVSpacing.md) {
            Image(systemName: icon)
                .font(.system(size: 30, weight: .medium))
                .foregroundStyle(Color.svAccent)
                .frame(width: 56, height: 56)
                .background(Color.svAccent.opacity(0.10))
                .clipShape(Circle())
                .accessibilityHidden(true)

            Text(title)
                .font(.svHeadline)
                .foregroundStyle(Color.svTextPrimary)
                .multilineTextAlignment(.center)

            Text(message)
                .font(.svSubheadline)
                .foregroundStyle(Color.svTextSecondary)
                .multilineTextAlignment(.center)
                .fixedSize(horizontal: false, vertical: true)

            if let actionTitle, let action {
                Button(actionTitle, action: action)
                    .font(.svSubheadline.weight(.semibold))
                    .foregroundStyle(Color.svAccent)
                    .padding(.top, SVSpacing.xs)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, SVSpacing.xxxl)
        .padding(.horizontal, SVSpacing.xl)
        .background(Color.svSurface)
        .clipShape(RoundedRectangle(cornerRadius: SVRadius.xl, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: SVRadius.xl, style: .continuous)
                .stroke(Color.svBorder, lineWidth: 1)
        )
        .accessibilityElement(children: .contain)
    }
}

#Preview {
    VStack(spacing: 16) {
        EmptyStateView(
            icon: "folder.badge.plus",
            title: "Aucun module",
            message: "Créez votre premier module pour commencer à organiser vos documents."
        )
        EmptyStateView(
            icon: "magnifyingglass",
            title: "Aucun résultat",
            message: "Essayez un autre mot-clé ou effacez la recherche.",
            actionTitle: "Effacer la recherche",
            action: {}
        )
    }
    .padding()
    .background(Color.svBackground)
}
