import { Tiro_Devanagari_Hindi, IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google';
import { siteUrl } from '@/lib/site';
import './globals.css';

const tiro = Tiro_Devanagari_Hindi({ subsets: ['devanagari', 'latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-display', display: 'swap' });
const plex = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-body', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '600'], variable: '--font-mono', display: 'swap' });

const title = "The Big Meter: India's electricity, live";
const description = 'Watch how much electricity India is using right now, what is making it, and how every state compares.';

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title,
  description,
  openGraph: { type: 'website', siteName: 'The Big Meter', title, description, images: [{ url: '/api/og', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/api/og'] },
};

export const viewport = { themeColor: '#f3ead7', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${tiro.variable} ${plex.variable} ${mono.variable}`}>
      <body>
        <header className="masthead wrap">
          <a href="/" className="display">The Big Meter</a>
          <span>India&apos;s electricity, live</span>
        </header>
        {children}
        <footer className="footer">
          <a href="/about">Where the numbers come from</a>
          <span>Live data: MERIT India and Vidyut Pravah. An independent project, not a government site.</span>
        </footer>
      </body>
    </html>
  );
}
