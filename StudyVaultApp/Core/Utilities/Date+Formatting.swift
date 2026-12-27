import Foundation

extension Date {
    func relativeDescription(reference: Date = .now) -> String {
        let formatter = RelativeDateTimeFormatter()
        formatter.locale = Locale(identifier: "fr_FR")
        formatter.unitsStyle = .full
        return formatter.localizedString(for: self, relativeTo: reference)
    }
}
