import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { BottomNav } from "../components/layout/BottomNav";

export function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-[#050505] flex flex-col pb-20 sm:pb-0">
      {/* Header */}
      <header className="bg-[#0a0a0a] shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <Link
              to="/"
              className="p-2 mr-4 hover:bg-[#050505] rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-white" />
            </Link>
            <span className="text-white font-medium text-lg">Privacy Policy</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-[#0a0a0a] rounded-lg shadow-sm p-6 sm:p-10 space-y-6 text-gray-300">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-6">Privacy Policy for Jessi Collections</h1>
          
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white">1. Information Collection</h2>
            <p>
              We collect information from you when you register on our site, place an order, subscribe to our newsletter, or fill out a form. The information collected may include your name, email address, mailing address, and phone number.
            </p>

            <h2 className="text-xl font-semibold text-white">2. Information Usage</h2>
            <p>
              Any of the information we collect from you may be used in one of the following ways:
              <br />- To personalize your experience
              <br />- To improve our website
              <br />- To improve customer service
              <br />- To process transactions
            </p>

            <h2 className="text-xl font-semibold text-white">3. Data Protection</h2>
            <p>
              We implement a variety of security measures to maintain the safety of your personal information when you place an order or enter, submit, or access your personal information.
            </p>

            <h2 className="text-xl font-semibold text-white">4. Cookies</h2>
            <p>
              We use cookies to understand and save your preferences for future visits and compile aggregate data about site traffic and site interaction so that we can offer better site experiences and tools in the future.
            </p>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
