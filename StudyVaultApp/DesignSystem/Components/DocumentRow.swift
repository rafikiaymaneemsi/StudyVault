import SwiftUI

struct DocumentRow: View {
    let title: String
    let subtitle: String
    let isFavorite: Bool
    var showsMenu: Bool = true
    var onOpen: (() -> Void)? = nil
    var onRename: (() -> Void)? = nil
    var onMove: (() -> Void)? = nil
    var onToggleFavorite: (() -> Void)? = nil
    var onShare: (() -> Void)? = nil
    var onDelete: (() -> Void)? = nil

    init(
        title: String,
        subtitle: String,
        isFavorite: Bool = false,
        showsMenu: Bool = true,
        onOpen: (() -> Void)? = nil,
        onRename: (() -> Void)? = nil,
        onMove: (() -> Void)? = nil,
        onToggleFavorite: (() -> Void)? = nil,
        onShare: (() -> Void)? = nil,
        onDelete: (() -> Void)? = nil
    ) {
        self.title = title
        self.subtitle = subtitle
        self.isFavorite = isFavorite
        self.showsMenu = showsMenu
        self.onOpen = onOpen
        self.onRename = onRename
        self.onMove = onMove
        self.onToggleFavorite = onToggleFavorite
        self.onShare = onShare
        self.onDelete = onDelete
    }

    init(document: DocumentEntity, onToggleFavorite: (() -> Void)? = nil, onDelete: (() -> Void)? = nil) {
        self.title = document.displayName
        let relative = document.importedAt.relativeDescription()
        let moduleName = document.module?.name ?? "Sans module"
        self.subtitle = "\(relative) • \(moduleName)"
        self.isFavorite = document.isFavorite
        self.showsMenu = true
        self.onOpen = nil
        self.onRename = nil
        self.onMove = nil
        self.onToggleFavorite = onToggleFavorite
        self.onShare = nil
        self.onDelete = onDelete
    }

    var body: some View {
        HStack(spacing: SVSpacing.md) {
            ZStack {
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .fill(Color.svPDF.opacity(0.10))
                    .frame(width: 48, height: 48)
                Text("PDF")
                    .font(.system(size: 11, weight: .heavy))
                    .foregroundStyle(Color.svPDF)
            }
            .accessibilityHidden(true)

            VStack(alignment: .leading, spacing: 4) {
                Text(title)
                    .font(.svHeadline)
                    .foregroundStyle(Color.svTextPrimary)
                    .lineLimit(1)

                Text(subtitle)
                    .font(.svCaption)
                    .foregroundStyle(Color.svTextSecondary)
                    .lineLimit(1)
            }

            Spacer(minLength: SVSpacing.sm)

            if showsMenu {
                Menu {
                    DocumentActionsMenu(
                        isFavorite: isFavorite,
                        onOpen: onOpen,
                        onRename: onRename,
                        onMove: onMove,
                        onToggleFavorite: onToggleFavorite,
                        onShare: onShare,
                        onDelete: onDelete
                    )
                } label: {
                    Image(systemName: "ellipsis")
                        .font(.system(size: 16, weight: .medium))
                        .foregroundStyle(Color.svTextSecondary)
                        .frame(width: 44, height: 44)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Actions pour \(title)")
            }
        }
        .padding(SVSpacing.md)
        .background(Color.svSurface)
        .clipShape(RoundedRectangle(cornerRadius: SVRadius.lg, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: SVRadius.lg, style: .continuous)
                .stroke(Color.svBorder, lineWidth: 1)
        )
        .accessibilityElement(children: .contain)
    }
}


#Preview {
    VStack(spacing: 10) {
        DocumentRow(title: "TD_C++_03.pdf", subtitle: "Il y a 2 min • C++ POO", isFavorite: false)
        DocumentRow(title: "TP_Reseaux_01.pdf", subtitle: "Il y a 15 min • Réseaux", isFavorite: true)
        DocumentRow(title: "Cours_BDD.pdf", subtitle: "Il y a 1 h • Base de données")
    }
    .padding()
    .background(Color.svBackground)
}
