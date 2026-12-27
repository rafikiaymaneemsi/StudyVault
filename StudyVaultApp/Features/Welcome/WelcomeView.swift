import SwiftUI

struct WelcomeView: View {
    let onStart: () -> Void

    var body: some View {
        ZStack {
            Color.svBackground
                .ignoresSafeArea()

            decorativeBackground

            ScrollView(.vertical, showsIndicators: false) {
                VStack(spacing: 0) {
                    Spacer(minLength: SVSpacing.xxl)

                    header
                        .padding(.top, SVSpacing.xl)

                    tagline
                        .padding(.top, SVSpacing.lg)

                    illustration
                        .padding(.top, SVSpacing.xxxl)

                    Spacer(minLength: SVSpacing.xxxl)

                    ctaSection
                        .padding(.top, SVSpacing.xl)
                        .padding(.bottom, SVSpacing.xxl)
                }
                .frame(maxWidth: 560)
                .padding(.horizontal, SVSpacing.xxl)
                .frame(maxWidth: .infinity)
            }
        }
    }

    private var decorativeBackground: some View {
        GeometryReader { proxy in
            let width = proxy.size.width
            let height = proxy.size.height

            ZStack {
                Circle()
                    .fill(Color.svAccent.opacity(0.16))
                    .frame(width: width * 0.62, height: width * 0.62)
                    .blur(radius: 2)
                    .position(x: width * 0.12, y: height * 0.08)

                Circle()
                    .fill(Color.svAccent.opacity(0.10))
                    .frame(width: width * 0.52, height: width * 0.52)
                    .blur(radius: 2)
                    .position(x: width * 0.92, y: height * 0.78)

                Circle()
                    .fill(Color.svAccent.opacity(0.08))
                    .frame(width: width * 0.28, height: width * 0.28)
                    .position(x: width * 0.82, y: height * 0.18)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .ignoresSafeArea()
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    private var header: some View {
        VStack(spacing: SVSpacing.lg) {
            BrandLogoMark(size: 112, cornerRadius: 28)
                .svShadow(SVShadow.card)

            BrandWordmark(style: .hero, showsUnderline: true)
        }
    }

    private var tagline: some View {
        Text("Tous vos documents universitaires,\nau même endroit.")
            .font(.system(.title3, design: .default))
            .foregroundStyle(Color.svTextSecondary)
            .multilineTextAlignment(.center)
            .fixedSize(horizontal: false, vertical: true)
            .accessibilityLabel("Tous vos documents universitaires, au même endroit.")
    }

    private var illustration: some View {
        GeometryReader { proxy in
            let scale = min(1, proxy.size.width / 360)
            WelcomeIllustrationView()
                .frame(width: 360, height: 330)
                .scaleEffect(scale, anchor: .center)
                .frame(width: proxy.size.width, height: 330 * scale)
                .position(x: proxy.size.width / 2, y: (330 * scale) / 2)
        }
        .frame(maxWidth: 360)
        .aspectRatio(360.0 / 330.0, contentMode: .fit)
        .accessibilityHidden(true)
    }

    private var ctaSection: some View {
        VStack(spacing: SVSpacing.lg) {
            PrimaryButton(title: "Commencer", trailingSystemImage: "chevron.right") {
                onStart()
            }
            .accessibilityHint("Ouvre le tableau de bord")

            HStack(alignment: .top, spacing: SVSpacing.sm) {
                Image(systemName: "lock.fill")
                    .font(.footnote)
                    .foregroundStyle(Color.svTextSecondary)
                    .padding(.top, 2)

                Text("100 % hors ligne · Vos documents restent sur votre appareil")
                    .font(.footnote)
                    .foregroundStyle(Color.svTextSecondary)
                    .multilineTextAlignment(.center)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .frame(maxWidth: .infinity, alignment: .center)
            .padding(.horizontal, SVSpacing.sm)
        }
    }
}

private struct WelcomeIllustrationView: View {
    var body: some View {
        ZStack {
            // Soft glow behind phone
            Ellipse()
                .fill(Color.svAccent.opacity(0.12))
                .frame(width: 260, height: 120)
                .offset(y: 120)
                .blur(radius: 4)

            phoneMock

            // Left floating actions
            VStack(alignment: .leading, spacing: 14) {
                floatingAction(icon: "camera.viewfinder", title: "Scanner")
                    .offset(x: -8)
                floatingAction(icon: "square.and.arrow.down", title: "Importer")
                    .offset(x: 6)
                floatingAction(icon: "folder.fill", title: "Organiser")
                    .offset(x: -2)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .offset(x: 0, y: -18)

            // Right PDF folder
            VStack {
                Spacer()
                HStack {
                    Spacer()
                    pdfFolder
                        .offset(x: 8, y: -30)
                }
            }

            // Sparkles
            sparkles
        }
    }

    private var phoneMock: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 34, style: .continuous)
                .fill(Color(red: 0.17, green: 0.19, blue: 0.23))
                .frame(width: 168, height: 290)
                .svShadow(SVShadow.floating)

            RoundedRectangle(cornerRadius: 28, style: .continuous)
                .fill(Color(red: 0.96, green: 0.96, blue: 0.95))
                .frame(width: 148, height: 270)

            VStack(spacing: 10) {
                HStack {
                    Spacer()
                    RoundedRectangle(cornerRadius: 2, style: .continuous)
                        .fill(Color.svTextSecondary.opacity(0.25))
                        .frame(width: 28, height: 4)
                    Spacer()
                }
                .padding(.top, 6)

                Spacer()

                scanDocument

                Spacer()
            }
            .frame(width: 148, height: 270)

            // Gold scan corners
            scanCorners
        }
    }

    private var scanDocument: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 10, style: .continuous)
                .fill(Color.white)
                .frame(width: 102, height: 132)
                .overlay(
                    RoundedRectangle(cornerRadius: 10, style: .continuous)
                        .stroke(Color.black.opacity(0.05), lineWidth: 1)
                )

            VStack(alignment: .leading, spacing: 8) {
                RoundedRectangle(cornerRadius: 2, style: .continuous)
                    .fill(Color.svTextSecondary.opacity(0.22))
                    .frame(width: 58, height: 6)
                RoundedRectangle(cornerRadius: 2, style: .continuous)
                    .fill(Color.svTextSecondary.opacity(0.16))
                    .frame(width: 72, height: 6)
                RoundedRectangle(cornerRadius: 2, style: .continuous)
                    .fill(Color.svTextSecondary.opacity(0.14))
                    .frame(width: 64, height: 6)
                RoundedRectangle(cornerRadius: 2, style: .continuous)
                    .fill(Color.svTextSecondary.opacity(0.12))
                    .frame(width: 70, height: 6)
                RoundedRectangle(cornerRadius: 2, style: .continuous)
                    .fill(Color.svTextSecondary.opacity(0.10))
                    .frame(width: 52, height: 6)
            }
            .padding(.top, 8)
        }
    }

    private var scanCorners: some View {
        let cornerColor = Color.svAccent
        let cornerLength: CGFloat = 22
        let cornerWidth: CGFloat = 3
        let width: CGFloat = 126
        let height: CGFloat = 166

        return ZStack {
            // top-left
            corner(color: cornerColor, length: cornerLength, width: cornerWidth, rotation: 0)
                .position(x: (360 - width) / 2 + 10, y: (330 - height) / 2 + 22)
            // top-right
            corner(color: cornerColor, length: cornerLength, width: cornerWidth, rotation: 90)
                .position(x: (360 + width) / 2 - 10, y: (330 - height) / 2 + 22)
            // bottom-left
            corner(color: cornerColor, length: cornerLength, width: cornerWidth, rotation: 270)
                .position(x: (360 - width) / 2 + 10, y: (330 + height) / 2 - 22)
            // bottom-right
            corner(color: cornerColor, length: cornerLength, width: cornerWidth, rotation: 180)
                .position(x: (360 + width) / 2 - 10, y: (330 + height) / 2 - 22)
        }
        .frame(width: 360, height: 330)
        .allowsHitTesting(false)
    }

    private func corner(color: Color, length: CGFloat, width: CGFloat, rotation: Double) -> some View {
        ZStack(alignment: .topLeading) {
            RoundedRectangle(cornerRadius: 1.5, style: .continuous)
                .fill(color)
                .frame(width: length, height: width)
            RoundedRectangle(cornerRadius: 1.5, style: .continuous)
                .fill(color)
                .frame(width: width, height: length)
        }
        .frame(width: length, height: length, alignment: .topLeading)
        .rotationEffect(.degrees(rotation))
    }

    private func floatingAction(icon: String, title: String) -> some View {
        HStack(spacing: SVSpacing.sm) {
            Image(systemName: icon)
                .font(.system(size: 14, weight: .semibold))
                .foregroundStyle(Color.svAccent)
                .frame(width: 20)
            Text(title)
                .font(.system(.subheadline, design: .default).weight(.medium))
                .foregroundStyle(Color.svTextPrimary)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 10)
        .background(Color.svSurface)
        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .stroke(Color.svBorder, lineWidth: 1)
        )
        .svShadow(SVShadow.soft)
    }

    private var pdfFolder: some View {
        ZStack(alignment: .bottom) {
            RoundedRectangle(cornerRadius: 12, style: .continuous)
                .fill(Color.svAccent.opacity(0.25))
                .frame(width: 108, height: 84)

            VStack(spacing: 6) {
                ZStack {
                    RoundedRectangle(cornerRadius: 8, style: .continuous)
                        .fill(Color.svAccent.opacity(0.9))
                        .frame(width: 52, height: 38)
                    Text("PDF")
                        .font(.system(size: 12, weight: .heavy))
                        .foregroundStyle(.white)
                }
                .padding(.top, 14)

                Spacer(minLength: 0)
            }
            .frame(width: 108, height: 84)
        }
    }

    private var sparkles: some View {
        ZStack {
            Image(systemName: "sparkle")
                .font(.system(size: 20, weight: .semibold))
                .foregroundStyle(Color.svAccent.opacity(0.85))
                .position(x: 280, y: 56)

            Image(systemName: "sparkle")
                .font(.system(size: 10, weight: .semibold))
                .foregroundStyle(Color.svAccent.opacity(0.7))
                .position(x: 304, y: 74)

            Path { path in
                path.move(to: CGPoint(x: 250, y: 292))
                path.addQuadCurve(to: CGPoint(x: 308, y: 258), control: CGPoint(x: 284, y: 292))
            }
            .stroke(Color.svAccent.opacity(0.75), style: StrokeStyle(lineWidth: 2.5, lineCap: .round))

            Image(systemName: "arrow.up.right")
                .font(.system(size: 10, weight: .bold))
                .foregroundStyle(Color.svAccent.opacity(0.75))
                .position(x: 310, y: 255)
        }
        .frame(width: 360, height: 330)
        .allowsHitTesting(false)
    }
}

#Preview("Welcome") {
    WelcomeView(onStart: {})
}

#Preview("Welcome - Small", traits: .fixedLayout(width: 320, height: 568)) {
    WelcomeView(onStart: {})
}
