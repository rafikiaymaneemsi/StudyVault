import CryptoKit
import Foundation

struct StoredFileMetadata: Sendable {
    let documentID: UUID
    let fileURL: URL
    let fileExtension: String
    let fileSizeBytes: Int64
    let sha256Hex: String
}

enum StorageError: LocalizedError {
    case fileNotFound
    case invalidPDF
    case copyFailed
    case moveFailed
    case deleteFailed
    case hashFailed
    case attributeReadFailed
    case securityScopedAccessDenied
    case appGroupUnavailable

    var errorDescription: String? {
        switch self {
        case .fileNotFound:
            return "Le fichier est introuvable."
        case .invalidPDF:
            return "Le fichier n'est pas un PDF valide."
        case .copyFailed:
            return "Impossible de copier le fichier."
        case .moveFailed:
            return "Impossible de déplacer le fichier."
        case .deleteFailed:
            return "Impossible de supprimer le fichier."
        case .hashFailed:
            return "Impossible de calculer l'empreinte du fichier."
        case .attributeReadFailed:
            return "Impossible de lire les attributs du fichier."
        case .securityScopedAccessDenied:
            return "Accès au fichier refusé."
        case .appGroupUnavailable:
            return "Le conteneur partagé est indisponible."
        }
    }
}

actor StorageService {
    static let shared = StorageService()

    private let fileManager: FileManager

    init(fileManager: FileManager = .default) {
        self.fileManager = fileManager
    }

    func bootstrap() throws {
        try StoragePaths.ensureBaseDirectoriesExist()
    }

    func importPDF(from sourceURL: URL, preferredDocumentID: UUID = UUID()) throws -> StoredFileMetadata {
        try bootstrap()

        let didStartAccess = sourceURL.startAccessingSecurityScopedResource()
        defer {
            if didStartAccess {
                sourceURL.stopAccessingSecurityScopedResource()
            }
        }

        guard fileManager.fileExists(atPath: sourceURL.path) else {
            throw StorageError.fileNotFound
        }

        let stagingURL = try StoragePaths.temporaryImportsDirectoryURL()
            .appendingPathComponent(UUID().uuidString)
            .appendingPathExtension("pdf")

        if fileManager.fileExists(atPath: stagingURL.path) {
            try fileManager.removeItem(at: stagingURL)
        }

        do {
            try fileManager.copyItem(at: sourceURL, to: stagingURL)
        } catch {
            throw StorageError.copyFailed
        }

        do {
            try validatePDF(at: stagingURL)
            let sha256Hex = try computeSHA256Hex(for: stagingURL)
            let fileSizeBytes = try fileSize(at: stagingURL)
            let destinationURL = try StoragePaths.documentFileURL(documentID: preferredDocumentID, fileExtension: "pdf")

            if fileManager.fileExists(atPath: destinationURL.path) {
                try fileManager.removeItem(at: destinationURL)
            }

            try fileManager.moveItem(at: stagingURL, to: destinationURL)
            // Best-effort: do not fail import if file protection attribute cannot be applied.
            try? FileProtection.applyCompleteUntilFirstUserAuthentication(to: destinationURL)

            return StoredFileMetadata(
                documentID: preferredDocumentID,
                fileURL: destinationURL,
                fileExtension: "pdf",
                fileSizeBytes: fileSizeBytes,
                sha256Hex: sha256Hex
            )
        } catch {
            try? fileManager.removeItem(at: stagingURL)
            throw error
        }
    }

    func fileURL(for documentID: UUID, fileExtension: String = "pdf") throws -> URL {
        try StoragePaths.documentFileURL(documentID: documentID, fileExtension: fileExtension)
    }

    func moveToTrash(documentID: UUID, fileExtension: String = "pdf") throws {
        let sourceURL = try StoragePaths.documentFileURL(documentID: documentID, fileExtension: fileExtension)
        let destinationURL = try StoragePaths.trashFileURL(documentID: documentID, fileExtension: fileExtension)

        guard fileManager.fileExists(atPath: sourceURL.path) else { return }

        if fileManager.fileExists(atPath: destinationURL.path) {
            try fileManager.removeItem(at: destinationURL)
        }

        do {
            try fileManager.moveItem(at: sourceURL, to: destinationURL)
        } catch {
            throw StorageError.moveFailed
        }
    }

    func restoreFromTrash(documentID: UUID, fileExtension: String = "pdf") throws {
        let sourceURL = try StoragePaths.trashFileURL(documentID: documentID, fileExtension: fileExtension)
        let destinationURL = try StoragePaths.documentFileURL(documentID: documentID, fileExtension: fileExtension)

        guard fileManager.fileExists(atPath: sourceURL.path) else {
            throw StorageError.fileNotFound
        }

        if fileManager.fileExists(atPath: destinationURL.path) {
            try fileManager.removeItem(at: destinationURL)
        }

        do {
            try fileManager.moveItem(at: sourceURL, to: destinationURL)
        } catch {
            throw StorageError.moveFailed
        }
    }

    func deletePermanently(documentID: UUID, fileExtension: String = "pdf") throws {
        let candidates = [
            try StoragePaths.documentFileURL(documentID: documentID, fileExtension: fileExtension),
            try StoragePaths.trashFileURL(documentID: documentID, fileExtension: fileExtension),
            try StoragePaths.thumbnailFileURL(documentID: documentID)
        ]

        for url in candidates where fileManager.fileExists(atPath: url.path) {
            do {
                try fileManager.removeItem(at: url)
            } catch {
                throw StorageError.deleteFailed
            }
        }
    }

    func cleanupTemporaryFiles(olderThan interval: TimeInterval = 24 * 60 * 60) throws {
        let tempDirectory = try StoragePaths.temporaryImportsDirectoryURL()
        guard fileManager.fileExists(atPath: tempDirectory.path) else { return }

        let urls = try fileManager.contentsOfDirectory(at: tempDirectory, includingPropertiesForKeys: [.contentModificationDateKey], options: [.skipsHiddenFiles])
        let cutoff = Date().addingTimeInterval(-interval)

        for url in urls {
            let values = try? url.resourceValues(forKeys: [.contentModificationDateKey])
            let modifiedAt = values?.contentModificationDate ?? .distantPast
            if modifiedAt < cutoff {
                try? fileManager.removeItem(at: url)
            }
        }
    }

    func computeSHA256Hex(for fileURL: URL) throws -> String {
        let handle: FileHandle
        do {
            handle = try FileHandle(forReadingFrom: fileURL)
        } catch {
            throw StorageError.hashFailed
        }
        defer { try? handle.close() }

        var hasher = SHA256()
        do {
            while true {
                let data = try handle.read(upToCount: 1024 * 1024)
                guard let data, !data.isEmpty else { break }
                hasher.update(data: data)
            }
        } catch {
            throw StorageError.hashFailed
        }

        let digest = hasher.finalize()
        return digest.map { String(format: "%02x", $0) }.joined()
    }

    func fileSize(at fileURL: URL) throws -> Int64 {
        do {
            let attributes = try fileManager.attributesOfItem(atPath: fileURL.path)
            return (attributes[.size] as? NSNumber)?.int64Value ?? 0
        } catch {
            throw StorageError.attributeReadFailed
        }
    }

    func validatePDF(at fileURL: URL) throws {
        let handle: FileHandle
        do {
            handle = try FileHandle(forReadingFrom: fileURL)
        } catch {
            throw StorageError.invalidPDF
        }
        defer { try? handle.close() }

        let header = (try? handle.read(upToCount: 5)) ?? Data()
        let signature = String(data: header, encoding: .ascii) ?? ""
        guard signature == "%PDF-" else {
            throw StorageError.invalidPDF
        }
    }
}
