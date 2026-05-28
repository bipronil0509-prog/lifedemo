// app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Link from 'next/link';
import { Heart, Activity, Map, ShieldCheck, PlusSquare } from 'lucide-react';
import { PulseAlert } from '../components/pulse/PulseAlert';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'LifeLink | Verified Community Donation Platform',
  description: 'AI-powered, Aadhaar-verified hyper-local blood donation and emergency pulse network.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-zinc-950 text-zinc-100 min-h-screen flex flex-col justify-between`}>
        <div>
          {/* Global slide-down pulse banner alerts */}
          <PulseAlert />

          {/* Navigation Bar Header */}
          <header className="border-b border-zinc-900 bg-zinc-950/70 backdrop-blur sticky top-0 z-40">
            <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
              
              {/* Logo */}
              <Link href="/" className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center text-white shadow-lg shadow-rose-600/20">
                  <Heart className="w-5 h-5 fill-white text-rose-600" />
                </div>
                <div>
                  <span className="font-bold tracking-tight text-zinc-100 text-base">LifeLink</span>
                  <span className="text-[9px] text-rose-500 uppercase tracking-widest font-bold block -mt-1 font-mono">Pulse Net</span>
                </div>
              </Link>

              {/* Navigation items */}
              <nav className="hidden md:flex items-center space-x-6">
                <Link
                  href="/"
                  className="text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition"
                >
                  Overview
                </Link>
                <Link
                  href="/map"
                  className="text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition flex items-center"
                >
                  <Map className="w-3.5 h-3.5 mr-1" />
                  Donor Map
                </Link>
                <Link
                  href="/create"
                  className="text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition flex items-center"
                >
                  <PlusSquare className="w-3.5 h-3.5 mr-1" />
                  Request Blood
                </Link>
                <Link
                  href="/mod-queue"
                  className="text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition flex items-center"
                >
                  <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                  Mod Queue
                </Link>
              </nav>

              {/* Action login button */}
              <div>
                <Link
                  href="/login"
                  className="text-xs font-bold bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 px-4 py-2 rounded-xl transition"
                >
                  Portal Login
                </Link>
              </div>

            </div>
          </header>

          {/* Main Content Area */}
          <main className="max-w-6xl mx-auto px-4 py-6">
            {children}
          </main>
        </div>

        {/* Footer */}
        <footer className="border-t border-zinc-900 py-6 bg-zinc-950/40 text-center">
          <p className="text-[10px] text-zinc-600 font-mono">
            HackSphere 2025 · Built with Next.js, Tailwind, Supabase PostGIS & Claude AI
          </p>
        </footer>
      </body>
    </html>
  );
}
