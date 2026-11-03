import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Global VIP — Demo Marketplace",
  description: "A premium fictional demo-number catalog. Listings are not real phone numbers."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>
    <header className="border-b border-white/10 bg-black/30">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
        <Link href="/" className="text-lg font-black tracking-wide"><span className="gold">◆</span> GLOBAL <span className="gold">VIP</span></Link>
        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
          <Link href="/numbers">Browse Numbers</Link><Link href="/orders">My Orders</Link><Link href="/login">Login</Link>
          <Link href="/admin" className="gold">Admin</Link>
        </div>
      </nav>
    </header>
    {children}
    <footer className="mt-20 border-t border-white/10 px-5 py-8 text-center text-xs text-slate-500">
      DEMO MARKETPLACE ONLY · Every listing is fictional, not callable, and not available for OTP. No real payments are processed.
    </footer>
  </body></html>;
}
