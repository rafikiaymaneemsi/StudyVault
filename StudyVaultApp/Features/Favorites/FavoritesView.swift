import SwiftUI
import SwiftData

struct FavoritesView: View {
    @Environment(\.modelContext) private var modelContext
    @Query(
        filter: #Predicate<DocumentEntity> { $0.isFavorite && !$0.isTrashed },
        sort: [SortDescriptor(\DocumentEntity.updatedAt, order: .reverse)]
    )
    private var favorites: [DocumentEntity]

    var body: some View {
        NavigationStack {
            Group {
                if favorites.isEmpty {
                    ScrollView {
                        VStack(spacing: SVSpacing.xl) {
                            EmptyStateView(
                                icon: "star",
                                title: "Aucun favori",
                                message: "Ajoutez un document en favori depuis le menu d'actions pour le retrouver rapidement ici."
                            )
                        }
                        .padding(.horizontal, SVSpacing.xl)
                        .padding(.top, SVSpacing.sm)
                        .padding(.bottom, SVSpacing.xxxl)
                    }
                } else {
                    ScrollView {
                        LazyVStack(spacing: SVSpacing.sm) {
                            ForEach(favorites) { document in
                                DocumentRow(
                                    document: document,
                                    onToggleFavorite: { toggleFavorite(document) },
                                    onDelete: { moveToTrash(document) }
                                )
                            }
                        }
                        .padding(.horizontal, SVSpacing.xl)
                        .padding(.top, SVSpacing.sm)
                        .padding(.bottom, SVSpacing.xxxl)
                    }
                }
            }
            .background(Color.svBackground.ignoresSafeArea())
            .navigationTitle("Favoris")
        }
    }

    private func toggleFavorite(_ document: DocumentEntity) {
        document.isFavorite.toggle()
        document.updatedAt = .now
        try? modelContext.save()
    }

    private func moveToTrash(_ document: DocumentEntity) {
        document.isTrashed = true
        document.trashedAt = .now
        document.updatedAt = .now
        try? modelContext.save()

        let documentID = document.id
        let fileExtension = document.fileExtension
        Task {
            try? await StorageService.shared.moveToTrash(documentID: documentID, fileExtension: fileExtension)
        }
    }
}

#Preview("Favorites - Empty") {
    FavoritesView()
        .modelContainer(try! ModelContainerProvider.makeContainer(inMemory: true))
}
