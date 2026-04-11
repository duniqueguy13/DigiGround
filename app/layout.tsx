import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Blurr Drop - Upload n\' Go',
  description: 'Fast, cosmic file uploader for sharing files at cosmic speed',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
