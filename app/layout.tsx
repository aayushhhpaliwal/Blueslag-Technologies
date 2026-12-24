import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  metadataBase: new URL('https://blueslag.com'),
  title: 'Blueslag',
  icons: { icon: 'https://blueslag.com/wp-content/uploads/2026/12/cropped-cropped-Bluslag-Orignal-black-1.png' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F7F3EB',
};

// No global CSS on purpose: every page brings its own scoped styles (including the
// html/body rules), exactly as on the Elementor Canvas pages.
// suppressHydrationWarning: page scripts add classes/styles to <html>/<body> while the
// document is still parsing, before React hydrates.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
