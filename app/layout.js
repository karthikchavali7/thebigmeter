import { Barlow_Condensed, IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google';
import { siteUrl } from '@/lib/site';
import './globals.css';

const barlow = Barlow_Condensed({ subsets: ['latin'], weight: ['600'], variable: '--font-display', display: 'swap' });
const plex = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-body', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['600'], variable: '--font-mono', display: 'swap' });

const title = 'India electricity demand live, state by state | The Big Meter';
const description = "India's live electricity demand in megawatts, generation from coal, solar, wind, hydro and nuclear, and power use in every state. Updates by itself.";

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: title, template: '%s | The Big Meter' },
  description,
  openGraph: { type: 'website', siteName: 'The Big Meter', title, description, images: [{ url: '/api/og', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/api/og'] },
};

export const viewport = { themeColor: '#000000', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${barlow.variable} ${plex.variable} ${mono.variable}`}>
      <body>
        <header className="masthead">
          <a href="/">The Big Meter</a>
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
