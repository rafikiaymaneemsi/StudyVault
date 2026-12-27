import SwiftUI
import SwiftData

struct DashboardView: View {
    var onOpenSettings: (() -> Void)? = nil
    var onOpenModules: (() -> Void)? = nil
    var onOpenSearch: (() -> Void)? = nil

    @Environment(\.modelContext) private var modelContext
    @Query(sort: [SortDescriptor(\ModuleEntity.updatedAt, order: .reverse)])
    private var modules: [ModuleEntity]

    @Query(
        filter: #Predicate<DocumentEntity> { !$0.isTrashed },
        sort: [SortDescriptor(\DocumentEntity.importedAt, order: .reverse)]
    )
    private var documents: [DocumentEntity]

    @Query(filter: #Predicate<DocumentEntity> { $0.isFavorite && !$0.isTrashed })
    private var favoriteDocuments: [DocumentEntity]

    @State private var searchText = ""

    private var rootModules: [ModuleEntity] {
        modules.filter { $0.parent == nil }
    }

    private var filteredModules: [ModuleEntity] {
        let base = rootModules
        let query = searchText.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !query.isEmpty else { return Array(base.prefix(4)) }
        return base.filter { $0.name.localizedCaseInsensitiveContains(query) }
    }

    private var filteredRecentDocuments: [DocumentEntity] {
        let query = searchText.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !query.isEmpty else { return Array(documents.prefix(5)) }
        return documents.filter { doc in
            doc.displayName.localizedCaseInsensitiveContains(query)
            || (doc.module?.name.localizedCaseInsensitiveContains(query) ?? false)
        }
    }

    private var pdfCount: Int {
        documents.filter { $0.fileExtension.lowercased() == "pdf" }.count
    }

    private var isSearching: Bool {
        !searchText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    var body: some View {
        NavigationStack {
            ZStack(alignment: .bottomTrailing) {
                Color.svBackground.ignoresSafeArea()

                ScrollView {
                    VStack(alignment: .leading, spacing: SVSpacing.xxl) {
                        header
                        greeting
                        SearchBarView(text: $searchText)

                        if isSearching && filteredModules.isEmpty && filteredRecentDocuments.isEmpty {
                            EmptyStateView(
                                icon: "magnifyingglass",
                                title: "Aucun résultat",
                                message: "Aucun document ni module ne correspond à votre recherche.",
                                actionTitle: "Effacer la recherche",
                                action: { searchText = "" }
                            )
                            .padding(.top, SVSpacing.sm)
                        } else {
                            statsSection
                            modulesSection
                            recentsSection
                        }
                    }
                    .padding(.horizontal, SVSpacing.xl)
                    .padding(.top, SVSpacing.sm)
                    .padding(.bottom, 96)
                }
                .scrollIndicators(.hidden)

                FloatingScannerButton {
                    // Scanner flow (Phase 3).
                }
                .padding(.trailing, SVSpacing.xl)
                .padding(.bottom, SVSpacing.lg)
            }
            .toolbar(.hidden, for: .navigationBar)
        }
    }

    private var header: some View {
        BrandHeader(showsSettings: true, onSettingsTap: onOpenSettings)
    }

    private var greeting: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("Bonjour 👋")
                .font(.system(size: 34, weight: .bold, design: .default))
                .foregroundStyle(Color.svTextPrimary)

            Text("Organisez vos documents, étudiez sereinement.")
                .font(.svSubheadline)
                .foregroundStyle(Color.svTextSecondary)
                .fixedSize(horizontal: false, vertical: true)
        }
        .accessibilityElement(children: .combine)
    }

    private var statsSection: some View {
        HStack(spacing: SVSpacing.md) {
            StatisticsCard(title: "Modules", value: rootModules.count, icon: .system(name: "folder.fill", tint: .svAccent))
            StatisticsCard(title: "Documents", value: documents.count, icon: .system(name: "doc.text.fill", tint: .svAccent))
            StatisticsCard(title: "PDF", value: pdfCount, icon: .badge(text: "PDF", tint: .svPDF))
            StatisticsCard(title: "Favoris", value: favoriteDocuments.count, icon: .system(name: "star.fill", tint: .svAccent))
        }
    }

    private var modulesSection: some View {
        VStack(alignment: .leading, spacing: SVSpacing.md) {
            SectionHeader(title: "Vos modules", actionTitle: "Tout voir", action: onOpenModules)

            if filteredModules.isEmpty {
                if isSearching {
                    EmptyStateView(
                        icon: "folder",
                        title: "Aucun module trouvé",
                        message: "Aucun module ne correspond à « \(searchText) »."
                    )
                } else {
                    EmptyStateView(
                        icon: "folder.badge.plus",
                        title: "Aucun module",
                        message: "Créez votre premier module pour commencer à organiser vos documents."
                    )
                }
            } else {
                LazyVGrid(
                    columns: [
                        GridItem(.flexible(), spacing: SVSpacing.md),
                        GridItem(.flexible(), spacing: SVSpacing.md)
                    ],
                    spacing: SVSpacing.md
                ) {
                    ForEach(filteredModules) { module in
                        ModuleCard(module: module)
                    }
                }
            }
        }
    }

    private var recentsSection: some View {
        VStack(alignment: .leading, spacing: SVSpacing.md) {
            SectionHeader(title: "Récents", actionTitle: "Tout voir", action: onOpenSearch)

            if filteredRecentDocuments.isEmpty {
                if isSearching {
                    EmptyStateView(
                        icon: "doc.text.magnifyingglass",
                        title: "Aucun document trouvé",
                        message: "Aucun document ne correspond à « \(searchText) »."
                    )
                } else {
                    EmptyStateView(
                        icon: "doc.badge.plus",
                        title: "Aucun document",
                        message: "Scannez ou importez votre premier PDF pour le retrouver ici."
                    )
                }
            } else {
                LazyVStack(spacing: SVSpacing.sm) {
                    ForEach(filteredRecentDocuments) { document in
                        DocumentRow(
                            document: document,
                            onToggleFavorite: { toggleFavorite(document) },
                            onDelete: { moveToTrash(document) }
                        )
                    }
                }
            }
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

#Preview("Dashboard - Empty") {
    DashboardView()
        .modelContainer(try! ModelContainerProvider.makeContainer(inMemory: true))
}

#Preview("Dashboard - Sample") {
    let container = try! ModelContainerProvider.makeContainer(inMemory: true)
    let context = container.mainContext

    let cpp = ModuleEntity(name: "C++ POO", iconName: "chevron.left.forwardslash.chevron.right", colorHex: "#7FA8D8", sortOrder: 0)
    let reseaux = ModuleEntity(name: "Réseaux", iconName: "wifi", colorHex: "#7FC8A0", sortOrder: 1)
    let bdd = ModuleEntity(name: "Base de données", iconName: "cylinder.split.1x2.fill", colorHex: "#A99AD8", sortOrder: 2)
    let maths = ModuleEntity(name: "Mathématiques", iconName: "function", colorHex: "#E7B07A", sortOrder: 3)
    [cpp, reseaux, bdd, maths].forEach { context.insert($0) }

    let doc1 = DocumentEntity(displayName: "TD_C++_03.pdf", originalFilename: "TD_C++_03.pdf", fileSizeBytes: 245_000, importedAt: .now.addingTimeInterval(-120), source: .files, module: cpp)
    let doc2 = DocumentEntity(displayName: "TP_Reseaux_01.pdf", originalFilename: "TP_Reseaux_01.pdf", fileSizeBytes: 512_000, importedAt: .now.addingTimeInterval(-900), source: .files, module: reseaux)
    let doc3 = DocumentEntity(displayName: "Cours_BDD.pdf", originalFilename: "Cours_BDD.pdf", fileSizeBytes: 1_200_000, importedAt: .now.addingTimeInterval(-3600), source: .files, module: bdd)
    [doc1, doc2, doc3].forEach { context.insert($0) }

    return DashboardView()
        .modelContainer(container)
}
