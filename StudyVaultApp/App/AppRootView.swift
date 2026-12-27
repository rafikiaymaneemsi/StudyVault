import SwiftUI

struct AppRootView: View {
    @Binding var hasCompletedWelcome: Bool

    var body: some View {
        Group {
            if hasCompletedWelcome {
                MainTabView()
            } else {
                WelcomeView {
                    hasCompletedWelcome = true
                }
            }
        }
        .animation(.easeInOut(duration: 0.25), value: hasCompletedWelcome)
    }
}

private struct MainTabView: View {
    @State private var selectedTab: AppTab = .home

    var body: some View {
        VStack(spacing: 0) {
            Group {
                switch selectedTab {
                case .home:
                    DashboardView(
                        onOpenSettings: { selectedTab = .settings },
                        onOpenModules: { selectedTab = .modules },
                        onOpenSearch: { selectedTab = .search }
                    )
                case .modules:
                    ModulesListView()
                case .search:
                    SearchView()
                case .favorites:
                    FavoritesView()
                case .settings:
                    SettingsView()
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)

            BottomNavigationBar(selectedTab: $selectedTab)
        }
        .background(Color.svSurface.ignoresSafeArea(edges: .bottom))
        .ignoresSafeArea(.keyboard, edges: .bottom)
    }
}

#Preview("Root - Dashboard") {
    AppRootView(hasCompletedWelcome: .constant(true))
        .modelContainer(try! ModelContainerProvider.makeContainer(inMemory: true))
}

#Preview("Root - Welcome") {
    AppRootView(hasCompletedWelcome: .constant(false))
}
