import Foundation

enum StoragePaths {
    static let appGroupIdentifier = "group.com.youssef.StudyVault"

    static func containerRootURL() throws -> URL {
        if let containerURL = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: appGroupIdentifier) {
            return containerURL.appendingPathComponent("StudyVault", isDirectory: true)
        }

        let applicationSupport = try FileManager.default.url(
            for: .applicationSupportDirectory,
            in: .userDomainMask,
            appropriateFor: nil,
            create: true
        )
        return applicationSupport.appendingPathComponent("StudyVaultFallback", isDirectory: true)
    }

    static func documentsDirectoryURL() throws -> URL {
        try containerRootURL().appendingPathComponent("Documents", isDirectory: true)
    }

    static func thumbnailsDirectoryURL() throws -> URL {
        try containerRootURL().appendingPathComponent("Thumbnails", isDirectory: true)
    }

    static func temporaryImportsDirectoryURL() throws -> URL {
        try containerRootURL().appendingPathComponent("Temporary/Imports", isDirectory: true)
    }

    static func trashDirectoryURL() throws -> URL {
        try containerRootURL().appendingPathComponent("Trash", isDirectory: true)
    }

    static func databaseDirectoryURL() throws -> URL {
        try containerRootURL().appendingPathComponent("Database", isDirectory: true)
    }

    static func ensureBaseDirectoriesExist() throws {
        let directories = [
            try documentsDirectoryURL(),
            try thumbnailsDirectoryURL(),
            try temporaryImportsDirectoryURL(),
            try trashDirectoryURL(),
            try databaseDirectoryURL()
        ]

        for directory in directories {
            try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
        }
    }

    static func documentFileURL(documentID: UUID, fileExtension: String = "pdf") throws -> URL {
        let ext = fileExtension.isEmpty ? "pdf" : fileExtension
        return try documentsDirectoryURL().appendingPathComponent("\(documentID.uuidString).\(ext)")
    }

    static func trashFileURL(documentID: UUID, fileExtension: String = "pdf") throws -> URL {
        let ext = fileExtension.isEmpty ? "pdf" : fileExtension
        return try trashDirectoryURL().appendingPathComponent("\(documentID.uuidString).\(ext)")
    }

    static func thumbnailFileURL(documentID: UUID) throws -> URL {
        try thumbnailsDirectoryURL().appendingPathComponent("\(documentID.uuidString).jpg")
    }
}
