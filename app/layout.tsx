import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title:       'DigiGround – Upload. Bundle. Share.',
  description: 'Fast, secure file and media sharing with DigiBundles. Backed by bunny.net.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-black text-[#f0f0f0] antialiased">
        {children}
      </body>
    </html>
  );
}
