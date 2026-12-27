import Foundation

enum FileProtection {
    static func applyCompleteUntilFirstUserAuthentication(to url: URL) throws {
        try FileManager.default.setAttributes(
            [.protectionKey: FileProtectionType.completeUntilFirstUserAuthentication],
            ofItemAtPath: url.path
        )
    }
}
