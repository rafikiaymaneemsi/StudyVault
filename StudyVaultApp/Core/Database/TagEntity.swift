import Foundation
import SwiftData

@Model
final class TagEntity {
    @Attribute(.unique) var id: UUID
    var name: String
    var isSystem: Bool
    var colorHex: String?
    var sortOrder: Int
    var createdAt: Date

    var documents: [DocumentEntity]

    init(
        id: UUID = UUID(),
        name: String,
        isSystem: Bool = false,
        colorHex: String? = nil,
        sortOrder: Int = 0,
        createdAt: Date = .now,
        documents: [DocumentEntity] = []
    ) {
        self.id = id
        self.name = name
        self.isSystem = isSystem
        self.colorHex = colorHex
        self.sortOrder = sortOrder
        self.createdAt = createdAt
        self.documents = documents
    }
}

extension TagEntity {
    static let systemTagNames: [String] = ["Cours", "TD", "TP", "Examens", "Résumés"]
}
