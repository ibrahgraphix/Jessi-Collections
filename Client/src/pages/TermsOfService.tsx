import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { BottomNav } from "../components/layout/BottomNav";
import { ThemeToggle } from "../components/common/ThemeToggle";

export function TermsOfService() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas pb-20 sm:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-line bg-plum">
        <div className="mx-auto flex h-14 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="mr-3 flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-white/80 transition-colors hover:bg-surface/10 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">Back</span>
          </Link>
          <span className="font-display text-sm font-semibold text-white sm:text-base">
            Terms of Service
          </span>
          <ThemeToggle variant="plum" className="ml-auto" />
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <article className="rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-10">
          <h1 className="mb-6 font-display text-2xl font-bold text-plum sm:text-3xl">
            Terms of Service for Jessi Collections
          </h1>

          <div className="space-y-4 text-[15px] leading-relaxed text-ink/90">
            <h2 className="font-display text-lg font-semibold text-plum">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing and using Jessi Collections, you accept and agree to
              be bound by the terms and provision of this agreement.
            </p>

            <h2 className="font-display text-lg font-semibold text-plum">
              2. Use License
            </h2>
            <p>
              Permission is granted to temporarily download one copy of the
              materials (information or software) on Jessi Collections for
              personal, non-commercial transitory viewing only.
            </p>

            <h2 className="font-display text-lg font-semibold text-plum">
              3. User Conduct
            </h2>
            <p>
              You agree not to use the platform in any way that is harmful,
              illegal, or inappropriate. You are responsible for all content you
              post and the consequences of doing so.
            </p>

            <h2 className="font-display text-lg font-semibold text-plum">
              4. Modifications
            </h2>
            <p>
              We reserve the right to revise these terms of service at any time
              without notice. By using this platform, you are agreeing to be
              bound by the then-current version of these terms of service.
            </p>
          </div>
        </article>
      </main>

      <BottomNav />
    </div>
  );
}
