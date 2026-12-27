import SwiftUI

struct ModuleCard: View {
    let name: String
    let documentCount: Int
    let iconName: String
    let accentColor: Color

    init(name: String, documentCount: Int, iconName: String, accentColor: Color) {
        self.name = name
        self.documentCount = documentCount
        self.iconName = iconName
        self.accentColor = accentColor
    }

    init(module: ModuleEntity) {
        self.name = module.name
        self.documentCount = module.documents.filter { !$0.isTrashed }.count
        self.iconName = module.iconName
        self.accentColor = Color(hex: module.colorHex)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .top) {
                Image(systemName: iconName)
                    .font(.system(size: 22, weight: .medium))
                    .foregroundStyle(Color.svPrimary)
                    .frame(width: 32, height: 32, alignment: .leading)

                Spacer(minLength: SVSpacing.sm)

                ZStack {
                    Circle()
                        .fill(accentColor.opacity(0.22))
                        .frame(width: 38, height: 38)
                    Image(systemName: "chevron.right")
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(Color.svTextSecondary)
                }
            }

            Spacer(minLength: SVSpacing.md)

            Text(name)
                .font(.svHeadline)
                .foregroundStyle(Color.svTextPrimary)
                .lineLimit(2)
                .fixedSize(horizontal: false, vertical: true)

            Text("\(documentCount) document\(documentCount > 1 ? "s" : "")")
                .font(.svSubheadline)
                .foregroundStyle(Color.svTextSecondary)
                .padding(.top, 4)
        }
        .padding(SVSpacing.lg)
        .frame(maxWidth: .infinity, minHeight: 138, alignment: .leading)
        .background(Color.svSurface)
        .clipShape(RoundedRectangle(cornerRadius: SVRadius.xl, style: .continuous))
        .overlay(alignment: .topTrailing) {
            Circle()
                .fill(accentColor.opacity(0.18))
                .frame(width: 72, height: 72)
                .offset(x: 18, y: -18)
                .allowsHitTesting(false)
        }
        .overlay(
            RoundedRectangle(cornerRadius: SVRadius.xl, style: .continuous)
                .stroke(Color.svBorder, lineWidth: 1)
        )
        .contentShape(RoundedRectangle(cornerRadius: SVRadius.xl, style: .continuous))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(name), \(documentCount) document\(documentCount > 1 ? "s" : "")")
        .accessibilityHint("Ouvre le module")
    }
}

#Preview {
    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 12) {
        ModuleCard(name: "C++ POO", documentCount: 6, iconName: "chevron.left.forwardslash.chevron.right", accentColor: Color(hex: "#7FA8D8"))
        ModuleCard(name: "Réseaux", documentCount: 5, iconName: "wifi", accentColor: Color(hex: "#7FC8A0"))
        ModuleCard(name: "Base de données", documentCount: 7, iconName: "cylinder.split.1x2.fill", accentColor: Color(hex: "#A99AD8"))
        ModuleCard(name: "Mathématiques", documentCount: 6, iconName: "function", accentColor: Color(hex: "#E7B07A"))
    }
    .padding()
    .background(Color.svBackground)
}
