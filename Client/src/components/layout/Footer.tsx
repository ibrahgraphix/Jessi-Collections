import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="mt-12 bg-plum text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="Jessi Collections"
              className="h-10 w-10 rounded-xl object-cover"
            />
            <div className="leading-tight">
              <p className="font-display text-base font-bold">Jessi Collections</p>
              <p className="text-xs text-white/60">Let&apos;s talk about fashion</p>
            </div>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/75">
            <Link to="/" className="transition-colors hover:text-marigold">
              Home
            </Link>
            <Link to="/terms" className="transition-colors hover:text-marigold">
              Terms of Service
            </Link>
            <Link to="/privacy" className="transition-colors hover:text-marigold">
              Privacy Policy
            </Link>
            <Link to="/signup" className="transition-colors hover:text-marigold">
              Sell with us
            </Link>
          </nav>
        </div>
        <div className="mt-8 border-t border-white/10 pt-6 text-center text-xs text-white/50 sm:text-left">
          © {new Date().getFullYear()} Jessi Collections. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
