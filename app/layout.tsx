import type { Metadata } from 'next';
import {
  Bricolage_Grotesque,
  Be_Vietnam_Pro,
  JetBrains_Mono,
  Noto_Sans_Thai,
  Noto_Sans_Myanmar,
  Noto_Sans_Khmer,
  Noto_Sans_Devanagari,
} from 'next/font/google';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin', 'vietnamese'],
  weight: ['600', '700', '800'],
  variable: '--font-bricolage',
  display: 'swap',
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-be-vietnam',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const notoThai = Noto_Sans_Thai({
  subsets: ['thai'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-thai',
  display: 'swap',
});

const notoMyanmar = Noto_Sans_Myanmar({
  subsets: ['myanmar'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-myanmar',
  display: 'swap',
});

const notoKhmer = Noto_Sans_Khmer({
  subsets: ['khmer'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-khmer',
  display: 'swap',
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-devanagari',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'MigrantGuard AI — Biết rõ quyền lao động của bạn, có bằng chứng đi kèm',
  description:
    'Nền tảng trí tuệ quyền lao động xuyên biên giới, đối chiếu lương 4 nguồn bằng chứng và kho lưu trữ cục bộ bảo vệ người lao động di cư.',
  openGraph: {
    title: 'MigrantGuard AI — Biết rõ quyền lao động của bạn, có bằng chứng đi kèm',
    description:
      'Nền tảng trí tuệ quyền lao động xuyên biên giới, đối chiếu lương 4 nguồn bằng chứng và kho lưu trữ cục bộ bảo vệ người lao động di cư.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MigrantGuard AI — Biết rõ quyền lao động của bạn, có bằng chứng đi kèm',
    description:
      'Đối chiếu lương 4 nguồn, kho bằng chứng niêm phong SHA-256 và gói luật theo quốc gia cho người lao động di cư.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="vi"
      className={`${bricolage.variable} ${beVietnam.variable} ${jetbrainsMono.variable} ${notoThai.variable} ${notoMyanmar.variable} ${notoKhmer.variable} ${notoDevanagari.variable} scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="font-sans bg-[#F3F6FC] text-[#2B3656] antialiased selection:bg-[#99BEE0]/40 selection:text-[#2B3656] overflow-x-hidden"
      >
        {children}
      </body>
    </html>
  );
}
