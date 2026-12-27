import SwiftUI

struct StatisticsCard: View {
    enum Icon {
        case system(name: String, tint: Color)
        case badge(text: String, tint: Color)
    }

    let title: String
    let value: Int
    let icon: Icon

    var body: some View {
        VStack(spacing: SVSpacing.sm) {
            iconView

            Text("\(value)")
                .font(.system(size: 22, weight: .bold, design: .rounded))
                .foregroundStyle(Color.svTextPrimary)
                .monospacedDigit()
                .contentTransition(.numericText())

            Text(title)
                .font(.svCaption)
                .foregroundStyle(Color.svTextSecondary)
                .lineLimit(1)
                .minimumScaleFactor(0.75)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, SVSpacing.lg)
        .padding(.horizontal, SVSpacing.xs)
        .background(Color.svSurface)
        .clipShape(RoundedRectangle(cornerRadius: SVRadius.lg, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: SVRadius.lg, style: .continuous)
                .stroke(Color.svBorder, lineWidth: 1)
        )
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(title): \(value)")
    }

    @ViewBuilder
    private var iconView: some View {
        switch icon {
        case .system(let name, let tint):
            Image(systemName: name)
                .font(.system(size: 20, weight: .semibold))
                .foregroundStyle(tint)
                .frame(height: 24)
        case .badge(let text, let tint):
            Text(text)
                .font(.system(size: 10, weight: .heavy))
                .foregroundStyle(.white)
                .padding(.horizontal, 6)
                .padding(.vertical, 4)
                .background(tint)
                .clipShape(RoundedRectangle(cornerRadius: 5, style: .continuous))
                .frame(height: 24)
        }
    }
}

#Preview {
    HStack(spacing: 12) {
        StatisticsCard(title: "Modules", value: 5, icon: .system(name: "folder.fill", tint: .svAccent))
        StatisticsCard(title: "Documents", value: 24, icon: .system(name: "doc.text.fill", tint: .svAccent))
        StatisticsCard(title: "PDF", value: 18, icon: .badge(text: "PDF", tint: .svPDF))
        StatisticsCard(title: "Favoris", value: 6, icon: .system(name: "star.fill", tint: .svAccent))
    }
    .padding()
    .background(Color.svBackground)
}
