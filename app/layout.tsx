import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CartoonCrafter | AI Cartoon Animation Studio',
  description: 'Design YouTube-ready AI cartoon animation videos with storyboarding, voice, and motion planning in one intuitive studio.'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-white antialiased">
        <main className="min-h-screen">{children}</main>
      </body>
    </html>
  );
}
