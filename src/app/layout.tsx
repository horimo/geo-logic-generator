import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Geo-Logic Generator - 幾何学魔法陣生成ツール',
  description: '純粋な数学的ロジック（三角関数）で幾何学魔法陣を生成するツール',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased">{children}</body>
    </html>
  );
}

