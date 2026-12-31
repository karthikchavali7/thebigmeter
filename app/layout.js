import { Tiro_Devanagari_Hindi, IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google';
import { siteUrl } from '@/lib/site';
import './globals.css';

const tiro = Tiro_Devanagari_Hindi({ subsets: ['devanagari', 'latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-display', display: 'swap' });
const plex = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-body', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '600'], variable: '--font-mono', display: 'swap' });

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: 'Bijli Kundli · Your electricity horoscope',
  description: 'Enter your birthday and state. Get your Bijli Rashi and the real story of the power that has lit up your life.',
  openGraph: { type: 'website', siteName: 'Bijli Kundli', images: ['/api/card'] },
  twitter: { card: 'summary_large_image' },
};

export const viewport = { themeColor: '#f3ead7', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${tiro.variable} ${plex.variable} ${mono.variable}`}>
      <body>
        {children}
        <footer className="footer">
          <a href="/">Bijli Kundli</a>
          <span aria-hidden="true">✦</span>
          <a href="/about">How it works and where the numbers come from</a>
        </footer>
      </body>
    </html>
  );
}
