import SwiftUI
import SwiftData

@main
struct StudyVaultApp: App {
    @AppStorage("hasCompletedWelcome") private var hasCompletedWelcome = false

    private let container: ModelContainer

    init() {
        do {
            container = try ModelContainerProvider.makeContainer()
        } catch {
            fatalError("Impossible d'initialiser le stockage StudyVault: \(error)")
        }

        Task.detached(priority: .utility) {
            try? await StorageService.shared.bootstrap()
            try? await StorageService.shared.cleanupTemporaryFiles()
        }
    }

    var body: some Scene {
        WindowGroup {
            AppRootView(hasCompletedWelcome: $hasCompletedWelcome)
        }
        .modelContainer(container)
    }
}
