import SwiftUI

enum AppTab: String, CaseIterable, Hashable, Identifiable {
    case home
    case modules
    case search
    case favorites
    case settings

    var id: String { rawValue }

    var title: String {
        switch self {
        case .home: return "Accueil"
        case .modules: return "Modules"
        case .search: return "Recherche"
        case .favorites: return "Favoris"
        case .settings: return "Paramètres"
        }
    }

    var systemImage: String {
        switch self {
        case .home: return "house.fill"
        case .modules: return "folder.fill"
        case .search: return "magnifyingglass"
        case .favorites: return "star.fill"
        case .settings: return "gearshape.fill"
        }
    }
}

struct BottomNavigationBar: View {
    @Binding var selectedTab: AppTab

    var body: some View {
        VStack(spacing: 0) {
            Divider()
                .overlay(Color.svBorder)

            HStack(spacing: 0) {
                ForEach(AppTab.allCases) { tab in
                    tabButton(tab)
                }
            }
            .padding(.top, SVSpacing.sm)
            .padding(.bottom, SVSpacing.xs)
            .padding(.horizontal, SVSpacing.sm)
            .background(Color.svSurface)
        }
        .accessibilityElement(children: .contain)
    }

    private func tabButton(_ tab: AppTab) -> some View {
        let isSelected = selectedTab == tab

        return Button {
            guard selectedTab != tab else { return }
            withAnimation(.easeInOut(duration: 0.18)) {
                selectedTab = tab
            }
        } label: {
            VStack(spacing: 6) {
                Image(systemName: tab.systemImage)
                    .font(.system(size: 20, weight: .medium))
                    .frame(height: 24)

                Text(tab.title)
                    .font(.system(size: 11, weight: isSelected ? .semibold : .regular))

                RoundedRectangle(cornerRadius: 2, style: .continuous)
                    .fill(isSelected ? Color.svAccent : Color.clear)
                    .frame(width: 28, height: 3)
            }
            .foregroundStyle(isSelected ? Color.svAccent : Color.svTextSecondary)
            .frame(maxWidth: .infinity)
            .padding(.vertical, SVSpacing.xs)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(tab.title)
        .accessibilityHint(isSelected ? "Onglet actif" : "Afficher \(tab.title)")
        .accessibilityAddTraits(isSelected ? .isSelected : [])
    }
}

#Preview {
    VStack {
        Spacer()
        BottomNavigationBar(selectedTab: .constant(.home))
    }
    .background(Color.svBackground)
}
