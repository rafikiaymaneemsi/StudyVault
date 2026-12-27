import Foundation
import SwiftData

enum ModelContainerProvider {
    static let storeFileName = "StudyVault.store"

    static let schema = Schema([
        ModuleEntity.self,
        DocumentEntity.self,
        TagEntity.self
    ])

    static func makeContainer(inMemory: Bool = false) throws -> ModelContainer {
        if inMemory {
            let configuration = ModelConfiguration(schema: schema, isStoredInMemoryOnly: true)
            return try ModelContainer(for: schema, configurations: [configuration])
        }

        let storeURL = try storeURL()
        let configuration = ModelConfiguration(schema: schema, url: storeURL)
        return try ModelContainer(for: schema, configurations: [configuration])
    }

    static func storeURL() throws -> URL {
        try StoragePaths.ensureBaseDirectoriesExist()
        return try StoragePaths.databaseDirectoryURL().appendingPathComponent(storeFileName)
    }
}
