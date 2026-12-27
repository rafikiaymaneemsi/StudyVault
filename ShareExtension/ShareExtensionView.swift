import SwiftUI

struct ShareExtensionView: View {
    let onImport: () -> Void
    let onCancel: () -> Void

    @State private var isImporting = false

    var body: some View {
        NavigationStack {
            VStack(spacing: 20) {
                Spacer()

                Image(systemName: "doc.badge.plus")
                    .font(.system(size: 44, weight: .medium))
                    .foregroundStyle(Color.svAccent)

                Text("Importer dans StudyVault")
                    .font(.title3.weight(.bold))
                    .foregroundStyle(Color.svPrimary)

                Text("Le document PDF sera enregistré localement sur votre appareil. Vous pourrez l'organiser dans un module depuis l'application.")
                    .font(.subheadline)
                    .foregroundStyle(Color.svTextSecondary)
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 24)

                Spacer()

                Button {
                    guard !isImporting else { return }
                    isImporting = true
                    onImport()
                } label: {
                    HStack {
                        if isImporting {
                            ProgressView()
                                .tint(.white)
                        }
                        Text(isImporting ? "Import en cours..." : "Enregistrer dans StudyVault")
                            .font(.headline.weight(.semibold))
                    }
                    .foregroundStyle(.white)
                    .frame(maxWidth: .infinity)
                    .frame(height: 52)
                    .background(Color.svPrimary)
                    .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                }
                .buttonStyle(.plain)
                .disabled(isImporting)
                .padding(.horizontal, 24)
                .padding(.bottom, 24)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(Color.svBackground)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Annuler") {
                        onCancel()
                    }
                    .disabled(isImporting)
                }
            }
        }
    }
}
