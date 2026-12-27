import Foundation
import SwiftData

@Model
final class ModuleEntity {
    @Attribute(.unique) var id: UUID
    var name: String
    var iconName: String
    var colorHex: String
    var createdAt: Date
    var updatedAt: Date
    var sortOrder: Int

    @Relationship(deleteRule: .nullify, inverse: \ModuleEntity.children)
    var parent: ModuleEntity?

    @Relationship(deleteRule: .cascade)
    var children: [ModuleEntity]

    @Relationship(deleteRule: .nullify, inverse: \DocumentEntity.module)
    var documents: [DocumentEntity]

    init(
        id: UUID = UUID(),
        name: String,
        iconName: String = "folder.fill",
        colorHex: String = "#DDAA39",
        createdAt: Date = .now,
        updatedAt: Date = .now,
        sortOrder: Int = 0,
        parent: ModuleEntity? = nil,
        children: [ModuleEntity] = [],
        documents: [DocumentEntity] = []
    ) {
        self.id = id
        self.name = name
        self.iconName = iconName
        self.colorHex = colorHex
        self.createdAt = createdAt
        self.updatedAt = updatedAt
        self.sortOrder = sortOrder
        self.parent = parent
        self.children = children
        self.documents = documents
    }

    var isRoot: Bool { parent == nil }
}
