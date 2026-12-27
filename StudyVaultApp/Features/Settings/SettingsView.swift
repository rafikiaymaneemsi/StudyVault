import SwiftUI

struct SettingsView: View {
    var body: some View {
        NavigationStack {
            List {
                Section {
                    HStack(spacing: SVSpacing.md) {
                        BrandLogoMark(size: 52)
                        VStack(alignment: .leading, spacing: 4) {
                            BrandWordmark(style: .compact, showsUnderline: false)
                            Text("Version 1.0")
                                .font(.svCaption)
                                .foregroundStyle(Color.svTextSecondary)
                        }
                    }
                    .padding(.vertical, SVSpacing.xs)
                }

                Section("Confidentialité") {
                    Label("100 % hors ligne", systemImage: "wifi.slash")
                    Label("Données stockées sur cet appareil", systemImage: "iphone")
                }

                Section("À venir") {
                    Label("Face ID", systemImage: "faceid")
                        .foregroundStyle(Color.svTextSecondary)
                    Label("Gestion du stockage", systemImage: "externaldrive")
                        .foregroundStyle(Color.svTextSecondary)
                    Label("Corbeille", systemImage: "trash")
                        .foregroundStyle(Color.svTextSecondary)
                }
            }
            .navigationTitle("Paramètres")
        }
    }
}

#Preview {
    SettingsView()
}
