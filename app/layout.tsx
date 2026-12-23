import type { Metadata } from 'next';
import { ChunkRecovery } from '@/components/ui/ChunkRecovery';
import './globals.css';

const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Bricolage+Grotesque:wght@600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Sans+Khmer:wght@400;500;600;700&family=Noto+Sans+Myanmar:wght@400;500;600;700&family=Noto+Sans+Thai:wght@400;500;600;700&display=swap';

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
    <html lang="vi" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={GOOGLE_FONTS_HREF} />
      </head>
      <body
        suppressHydrationWarning
        className="font-sans bg-[#F3F6FC] text-[#2B3656] antialiased selection:bg-[#99BEE0]/40 selection:text-[#2B3656] overflow-x-clip"
      >
        <ChunkRecovery />
        {children}
      </body>
    </html>
  );
}
