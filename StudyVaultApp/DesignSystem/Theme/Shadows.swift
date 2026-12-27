import SwiftUI

enum SVShadow {
    static let card = ShadowStyle(color: .black.opacity(0.05), radius: 10, x: 0, y: 4)
    static let floating = ShadowStyle(color: .black.opacity(0.18), radius: 12, x: 0, y: 6)
    static let soft = ShadowStyle(color: .black.opacity(0.04), radius: 6, x: 0, y: 2)
}

struct ShadowStyle {
    let color: Color
    let radius: CGFloat
    let x: CGFloat
    let y: CGFloat
}

extension View {
    func svShadow(_ style: ShadowStyle) -> some View {
        shadow(color: style.color, radius: style.radius, x: style.x, y: style.y)
    }
}
