import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { BottomNav } from "../components/layout/BottomNav";
import { ThemeToggle } from "../components/common/ThemeToggle";

export function PrivacyPolicy() {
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
            Privacy Policy
          </span>
          <ThemeToggle variant="plum" className="ml-auto" />
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <article className="rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-10">
          <h1 className="mb-6 font-display text-2xl font-bold text-plum sm:text-3xl">
            Privacy Policy for Jessi Collections
          </h1>

          <div className="space-y-4 text-[15px] leading-relaxed text-ink/90">
            <h2 className="font-display text-lg font-semibold text-plum">
              1. Information Collection
            </h2>
            <p>
              We collect information from you when you register on our site,
              place an order, subscribe to our newsletter, or fill out a form.
              The information collected may include your name, email address,
              mailing address, and phone number.
            </p>

            <h2 className="font-display text-lg font-semibold text-plum">
              2. Information Usage
            </h2>
            <p>
              Any of the information we collect from you may be used in one of
              the following ways:
              <br />- To personalize your experience
              <br />- To improve our website
              <br />- To improve customer service
              <br />- To process transactions
            </p>

            <h2 className="font-display text-lg font-semibold text-plum">
              3. Data Protection
            </h2>
            <p>
              We implement a variety of security measures to maintain the safety
              of your personal information when you place an order or enter,
              submit, or access your personal information.
            </p>

            <h2 className="font-display text-lg font-semibold text-plum">
              4. Cookies
            </h2>
            <p>
              We use cookies to understand and save your preferences for future
              visits and compile aggregate data about site traffic and site
              interaction so that we can offer better site experiences and
              tools in the future.
            </p>
          </div>
        </article>
      </main>

      <BottomNav />
    </div>
  );
}
