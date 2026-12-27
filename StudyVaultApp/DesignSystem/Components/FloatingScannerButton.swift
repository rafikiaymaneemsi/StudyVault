import SwiftUI

struct FloatingScannerButton: View {
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(systemName: "viewfinder")
                .font(.system(size: 24, weight: .semibold))
                .foregroundStyle(.white)
                .frame(width: 64, height: 64)
                .background(Color.svPrimary)
                .clipShape(Circle())
                .svShadow(SVShadow.floating)
        }
        .buttonStyle(SVScaleButtonStyle())
        .accessibilityLabel("Scanner un document")
        .accessibilityHint("La numérisation sera disponible dans une prochaine phase")
    }
}

#Preview {
    ZStack {
        Color.svBackground.ignoresSafeArea()
        FloatingScannerButton(action: {})
    }
}
