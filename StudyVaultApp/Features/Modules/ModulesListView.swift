import SwiftUI
import SwiftData

struct ModulesListView: View {
    @Query(sort: [SortDescriptor(\ModuleEntity.updatedAt, order: .reverse)])
    private var modules: [ModuleEntity]

    private var rootModules: [ModuleEntity] {
        modules.filter { $0.parent == nil }
    }

    var body: some View {
        NavigationStack {
            Group {
                if rootModules.isEmpty {
                    ScrollView {
                        VStack(spacing: SVSpacing.xl) {
                            headerBlock
                            EmptyStateView(
                                icon: "folder.badge.plus",
                                title: "Aucun module",
                                message: "Créez votre premier module pour commencer à organiser vos documents."
                            )
                        }
                        .padding(.horizontal, SVSpacing.xl)
                        .padding(.top, SVSpacing.sm)
                        .padding(.bottom, SVSpacing.xxxl)
                    }
                } else {
                    ScrollView {
                        VStack(alignment: .leading, spacing: SVSpacing.lg) {
                            headerBlock

                            LazyVGrid(
                                columns: [
                                    GridItem(.flexible(), spacing: SVSpacing.md),
                                    GridItem(.flexible(), spacing: SVSpacing.md)
                                ],
                                spacing: SVSpacing.md
                            ) {
                                ForEach(rootModules) { module in
                                    ModuleCard(module: module)
                                }
                            }
                        }
                        .padding(.horizontal, SVSpacing.xl)
                        .padding(.top, SVSpacing.sm)
                        .padding(.bottom, SVSpacing.xxxl)
                    }
                }
            }
            .background(Color.svBackground.ignoresSafeArea())
            .navigationTitle("Modules")
            .navigationBarTitleDisplayMode(.inline)
        }
    }

    private var headerBlock: some View {
        VStack(alignment: .leading, spacing: SVSpacing.xs) {
            Text("Organisez vos cours par module.")
                .font(.svSubheadline)
                .foregroundStyle(Color.svTextSecondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

#Preview("Modules - Empty") {
    ModulesListView()
        .modelContainer(try! ModelContainerProvider.makeContainer(inMemory: true))
}
