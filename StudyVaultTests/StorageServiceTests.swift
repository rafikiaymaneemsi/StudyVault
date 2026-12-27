import XCTest
@testable import StudyVault

final class StorageServiceTests: XCTestCase {

    func testComputeSHA256HexReturnsStableHash() async throws {
        let service = StorageService(fileManager: .default)
        let tempURL = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString).appendingPathExtension("pdf")
        let data = Data("%PDF-1.4 test content".utf8)
        try data.write(to: tempURL)
        defer { try? FileManager.default.removeItem(at: tempURL) }

        let hash1 = try await service.computeSHA256Hex(for: tempURL)
        let hash2 = try await service.computeSHA256Hex(for: tempURL)

        XCTAssertEqual(hash1, hash2)
        XCTAssertEqual(hash1.count, 64)
    }

    func testValidatePDFAcceptsValidHeader() async throws {
        let service = StorageService(fileManager: .default)
        let tempURL = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString).appendingPathExtension("pdf")
        try Data("%PDF-1.7\n".utf8).write(to: tempURL)
        defer { try? FileManager.default.removeItem(at: tempURL) }

        try await service.validatePDF(at: tempURL)
    }

    func testValidatePDFRejectsInvalidHeader() async throws {
        let service = StorageService(fileManager: .default)
        let tempURL = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString).appendingPathExtension("pdf")
        try Data("NOT_A_PDF".utf8).write(to: tempURL)
        defer { try? FileManager.default.removeItem(at: tempURL) }

        do {
            try await service.validatePDF(at: tempURL)
            XCTFail("Expected invalid PDF error")
        } catch let error as StorageError {
            XCTAssertEqual(error.errorDescription, StorageError.invalidPDF.errorDescription)
        } catch {
            XCTFail("Unexpected error: \(error)")
        }
    }

    func testFileSizeReturnsExpectedValue() async throws {
        let service = StorageService(fileManager: .default)
        let tempURL = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString).appendingPathExtension("bin")
        let data = Data(repeating: 0xAB, count: 128)
        try data.write(to: tempURL)
        defer { try? FileManager.default.removeItem(at: tempURL) }

        let size = try await service.fileSize(at: tempURL)
        XCTAssertEqual(size, 128)
    }
}
