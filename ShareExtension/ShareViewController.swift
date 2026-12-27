import UIKit
import SwiftUI
import SwiftData
import UniformTypeIdentifiers

final class ShareViewController: UIViewController {
    private let container: ModelContainer

    override init(nibName nibNameOrNil: String?, bundle nibBundleOrNil: Bundle?) {
        do {
            container = try ModelContainerProvider.makeContainer()
        } catch {
            fatalError("Impossible d'initialiser StudyVault Share Extension: \(error)")
        }
        super.init(nibName: nibNameOrNil, bundle: nibBundleOrNil)
    }

    required init?(coder: NSCoder) {
        do {
            container = try ModelContainerProvider.makeContainer()
        } catch {
            fatalError("Impossible d'initialiser StudyVault Share Extension: \(error)")
        }
        super.init(coder: coder)
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground

        let rootView = ShareExtensionView(
            onImport: { [weak self] in
                self?.handleImport()
            },
            onCancel: { [weak self] in
                self?.cancel()
            }
        )

        let hostingController = UIHostingController(rootView: rootView)
        addChild(hostingController)
        hostingController.view.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(hostingController.view)

        NSLayoutConstraint.activate([
            hostingController.view.topAnchor.constraint(equalTo: view.topAnchor),
            hostingController.view.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            hostingController.view.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            hostingController.view.trailingAnchor.constraint(equalTo: view.trailingAnchor)
        ])

        hostingController.didMove(toParent: self)
    }

    private func handleImport() {
        guard let extensionItems = extensionContext?.inputItems as? [NSExtensionItem] else {
            complete()
            return
        }

        Task { @MainActor in
            let result = await importItems(extensionItems)
            if result {
                complete()
            } else {
                cancel()
            }
        }
    }

    @MainActor
    private func importItems(_ items: [NSExtensionItem]) async -> Bool {
        let providers = items.flatMap { $0.attachments ?? [] }
        guard !providers.isEmpty else { return false }

        var importedCount = 0
        let context = ModelContext(container)

        for provider in providers {
            guard provider.hasItemConformingToTypeIdentifier(UTType.pdf.identifier) else { continue }

            var tempURL: URL?
            do {
                let suggestedName = provider.suggestedName
                let sourceURL = try await loadFileURL(from: provider)
                tempURL = sourceURL
                let metadata = try await StorageService.shared.importPDF(from: sourceURL)

                let originalFilename = suggestedName.map { name in
                    name.lowercased().hasSuffix(".pdf") ? name : "\(name).pdf"
                } ?? sourceURL.lastPathComponent

                let displayName = (originalFilename as NSString).deletingPathExtension

                let document = DocumentEntity(
                    id: metadata.documentID,
                    displayName: displayName.isEmpty ? "Document importé" : displayName,
                    originalFilename: originalFilename,
                    fileExtension: metadata.fileExtension,
                    fileSizeBytes: metadata.fileSizeBytes,
                    sha256Hex: metadata.sha256Hex,
                    source: .shareExtension,
                    module: nil
                )

                context.insert(document)
                do {
                    try context.save()
                    importedCount += 1
                } catch {
                    // Best-effort rollback: avoid orphan file when DB save fails.
                    try? await StorageService.shared.deletePermanently(
                        documentID: metadata.documentID,
                        fileExtension: metadata.fileExtension
                    )
                    throw error
                }
            } catch {
                // Continue importing remaining items.
            }

            if let tempURL {
                try? FileManager.default.removeItem(at: tempURL)
            }
        }

        return importedCount > 0
    }

    private func loadFileURL(from provider: NSItemProvider) async throws -> URL {
        try await withCheckedThrowingContinuation { continuation in
            provider.loadFileRepresentation(forTypeIdentifier: UTType.pdf.identifier) { url, error in
                if let error {
                    continuation.resume(throwing: error)
                    return
                }

                guard let url else {
                    continuation.resume(throwing: StorageError.fileNotFound)
                    return
                }

                let tempURL = FileManager.default.temporaryDirectory
                    .appendingPathComponent(UUID().uuidString)
                    .appendingPathExtension("pdf")

                do {
                    if FileManager.default.fileExists(atPath: tempURL.path) {
                        try FileManager.default.removeItem(at: tempURL)
                    }
                    try FileManager.default.copyItem(at: url, to: tempURL)
                    continuation.resume(returning: tempURL)
                } catch {
                    continuation.resume(throwing: error)
                }
            }
        }
    }

    private func complete() {
        extensionContext?.completeRequest(returningItems: nil)
    }

    private func cancel() {
        let error = NSError(domain: "com.youssef.StudyVault.ShareExtension", code: 1)
        extensionContext?.cancelRequest(withError: error)
    }
}
