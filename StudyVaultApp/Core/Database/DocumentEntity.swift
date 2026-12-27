import Foundation
import SwiftData

enum ImportSource: String, Codable, CaseIterable, Sendable {
    case scanner
    case files
    case shareExtension
    case unknown
}

@Model
final class DocumentEntity {
    @Attribute(.unique) var id: UUID
    var displayName: String
    var originalFilename: String
    var fileExtension: String
    var fileSizeBytes: Int64
    var pageCount: Int
    var sha256Hex: String
    var importedAt: Date
    var updatedAt: Date
    var lastOpenedAt: Date?
    var isFavorite: Bool
    var isTrashed: Bool
    var trashedAt: Date?
    var sourceRawValue: String
    var thumbnailRelativePath: String?

    var module: ModuleEntity?

    @Relationship(deleteRule: .nullify, inverse: \TagEntity.documents)
    var tags: [TagEntity]

    init(
        id: UUID = UUID(),
        displayName: String,
        originalFilename: String,
        fileExtension: String = "pdf",
        fileSizeBytes: Int64 = 0,
        pageCount: Int = 0,
        sha256Hex: String = "",
        importedAt: Date = .now,
        updatedAt: Date = .now,
        lastOpenedAt: Date? = nil,
        isFavorite: Bool = false,
        isTrashed: Bool = false,
        trashedAt: Date? = nil,
        source: ImportSource = .unknown,
        thumbnailRelativePath: String? = nil,
        module: ModuleEntity? = nil,
        tags: [TagEntity] = []
    ) {
        self.id = id
        self.displayName = displayName
        self.originalFilename = originalFilename
        self.fileExtension = fileExtension
        self.fileSizeBytes = fileSizeBytes
        self.pageCount = pageCount
        self.sha256Hex = sha256Hex
        self.importedAt = importedAt
        self.updatedAt = updatedAt
        self.lastOpenedAt = lastOpenedAt
        self.isFavorite = isFavorite
        self.isTrashed = isTrashed
        self.trashedAt = trashedAt
        self.sourceRawValue = source.rawValue
        self.thumbnailRelativePath = thumbnailRelativePath
        self.module = module
        self.tags = tags
    }

    var source: ImportSource {
        get { ImportSource(rawValue: sourceRawValue) ?? .unknown }
        set { sourceRawValue = newValue.rawValue }
    }

    var fileName: String {
        let ext = fileExtension.isEmpty ? "pdf" : fileExtension
        return "\(id.uuidString).\(ext)"
    }
}
