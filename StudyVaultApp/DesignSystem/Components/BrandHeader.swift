import SwiftUI

struct BrandLogoMark: View {
    var size: CGFloat = 40
    var cornerRadius: CGFloat? = nil

    private var resolvedCornerRadius: CGFloat {
        cornerRadius ?? size * 0.24
    }

    var body: some View {
        Image("BrandLogo")
            .resizable()
            .scaledToFit()
            .frame(width: size, height: size)
            .clipShape(RoundedRectangle(cornerRadius: resolvedCornerRadius, style: .continuous))
            .accessibilityLabel("Logo StudyVault")
    }
}

struct BrandWordmark: View {
    enum Style {
        case compact
        case hero
    }

    var style: Style = .compact
    var showsUnderline: Bool = false

    private var fontSize: CGFloat {
        switch style {
        case .compact: return 28
        case .hero: return 44
        }
    }

    var body: some View {
        HStack(spacing: 0) {
            Text("Study")
                .foregroundStyle(Color.svPrimary)
            Text("Vault")
                .foregroundStyle(Color.svAccent)
                .overlay(alignment: .bottom) {
                    if showsUnderline {
                        RoundedRectangle(cornerRadius: 2, style: .continuous)
                            .fill(Color.svAccent)
                            .frame(height: style == .hero ? 4 : 3)
                            .offset(y: style == .hero ? 6 : 4)
                    }
                }
        }
        .font(.system(size: fontSize, weight: .bold, design: .default))
        .accessibilityElement(children: .combine)
        .accessibilityLabel("StudyVault")
    }
}

struct BrandHeader: View {
    var showsSettings: Bool = true
    var onSettingsTap: (() -> Void)? = nil

    var body: some View {
        HStack(alignment: .center, spacing: SVSpacing.md) {
            HStack(spacing: 10) {
                BrandLogoMark(size: 40)
                BrandWordmark(style: .compact, showsUnderline: false)
            }
            .accessibilityElement(children: .combine)
            .accessibilityLabel("StudyVault")

            Spacer(minLength: SVSpacing.md)

            if showsSettings {
                Button {
                    onSettingsTap?()
                } label: {
                    Image(systemName: "gearshape")
                        .font(.system(size: 20, weight: .medium))
                        .foregroundStyle(Color.svPrimary)
                        .frame(width: 44, height: 44)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Paramètres")
            }
        }
    }
}

#Preview("Dashboard header") {
    BrandHeader()
        .padding()
        .background(Color.svBackground)
}

#Preview("Wordmark hero") {
    BrandWordmark(style: .hero, showsUnderline: true)
        .padding()
        .background(Color.svBackground)
}
