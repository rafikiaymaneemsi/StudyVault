import SwiftUI

struct DocumentActionsMenu: View {
    let isFavorite: Bool
    var onOpen: (() -> Void)? = nil
    var onRename: (() -> Void)? = nil
    var onMove: (() -> Void)? = nil
    var onToggleFavorite: (() -> Void)? = nil
    var onShare: (() -> Void)? = nil
    var onDelete: (() -> Void)? = nil

    var body: some View {
        Button {
            onOpen?()
        } label: {
            Label("Ouvrir", systemImage: "doc.text")
        }
        .disabled(onOpen == nil)

        Button {
            onRename?()
        } label: {
            Label("Renommer", systemImage: "pencil")
        }
        .disabled(onRename == nil)

        Button {
            onMove?()
        } label: {
            Label("Déplacer", systemImage: "folder")
        }
        .disabled(onMove == nil)

        Button {
            onToggleFavorite?()
        } label: {
            Label(isFavorite ? "Retirer des favoris" : "Ajouter aux favoris",
                  systemImage: isFavorite ? "star.slash" : "star")
        }
        .disabled(onToggleFavorite == nil)

        Button {
            onShare?()
        } label: {
            Label("Partager", systemImage: "square.and.arrow.up")
        }
        .disabled(onShare == nil)

        Divider()

        Button(role: .destructive) {
            onDelete?()
        } label: {
            Label("Supprimer", systemImage: "trash")
        }
        .disabled(onDelete == nil)
    }
}
