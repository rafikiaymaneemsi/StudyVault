import SwiftUI
import SwiftData

struct SearchView: View {
    @Query(sort: [SortDescriptor(\ModuleEntity.name)])
    private var modules: [ModuleEntity]

    @Query(
        filter: #Predicate<DocumentEntity> { !$0.isTrashed },
        sort: [SortDescriptor(\DocumentEntity.importedAt, order: .reverse)]
    )
    private var documents: [DocumentEntity]

    @State private var query = ""

    private var trimmedQuery: String {
        query.trimmingCharacters(in: .whitespacesAndNewlines)
    }

    private var filteredModules: [ModuleEntity] {
        guard !trimmedQuery.isEmpty else { return [] }
        return modules.filter { $0.name.localizedCaseInsensitiveContains(trimmedQuery) }
    }

    private var filteredDocuments: [DocumentEntity] {
        guard !trimmedQuery.isEmpty else { return [] }
        return documents.filter { doc in
            doc.displayName.localizedCaseInsensitiveContains(trimmedQuery)
            || (doc.module?.name.localizedCaseInsensitiveContains(trimmedQuery) ?? false)
        }
    }

    var body: some View {
        NavigationStack {
            Group {
                if trimmedQuery.isEmpty {
                    ScrollView {
                        VStack(spacing: SVSpacing.xl) {
                            EmptyStateView(
                                icon: "magnifyingglass",
                                title: "Rechercher un document",
                                message: "Tapez le nom d'un document ou d'un module pour lancer une recherche."
                            )
                        }
                        .padding(.horizontal, SVSpacing.xl)
                        .padding(.top, SVSpacing.sm)
                        .padding(.bottom, SVSpacing.xxxl)
                    }
                } else if filteredModules.isEmpty && filteredDocuments.isEmpty {
                    ScrollView {
                        VStack(spacing: SVSpacing.xl) {
                            EmptyStateView(
                                icon: "magnifyingglass",
                                title: "Aucun résultat",
                                message: "Aucun résultat pour « \(trimmedQuery) ». Essayez un autre mot-clé.",
                                actionTitle: "Effacer la recherche",
                                action: { query = "" }
                            )
                        }
                        .padding(.horizontal, SVSpacing.xl)
                        .padding(.top, SVSpacing.sm)
                        .padding(.bottom, SVSpacing.xxxl)
                    }
                } else {
                    List {
                        if !filteredModules.isEmpty {
                            Section("Modules") {
                                ForEach(filteredModules) { module in
                                    HStack(spacing: SVSpacing.md) {
                                        Image(systemName: module.iconName)
                                            .foregroundStyle(Color.svAccent)
                                            .frame(width: 24)
                                        VStack(alignment: .leading, spacing: 2) {
                                            Text(module.name)
                                                .font(.svHeadline)
                                                .foregroundStyle(Color.svTextPrimary)
                                            Text("\(module.documents.count) document\(module.documents.count > 1 ? "s" : "")")
                                                .font(.svCaption)
                                                .foregroundStyle(Color.svTextSecondary)
                                        }
                                    }
                                    .padding(.vertical, 4)
                                }
                            }
                        }

                        if !filteredDocuments.isEmpty {
                            Section("Documents") {
                                ForEach(filteredDocuments) { document in
                                    VStack(alignment: .leading, spacing: 4) {
                                        Text(document.displayName)
                                            .font(.svHeadline)
                                            .foregroundStyle(Color.svTextPrimary)
                                            .lineLimit(1)
                                        Text(document.module?.name ?? "Sans module")
                                            .font(.svCaption)
                                            .foregroundStyle(Color.svTextSecondary)
                                    }
                                    .padding(.vertical, 4)
                                }
                            }
                        }
                    }
                    .listStyle(.insetGrouped)
                }
            }
            .background(Color.svBackground.ignoresSafeArea())
            .navigationTitle("Recherche")
            .searchable(text: $query, prompt: "Rechercher un document...")
        }
    }
}

#Preview("Search - Empty") {
    SearchView()
        .modelContainer(try! ModelContainerProvider.makeContainer(inMemory: true))
}
