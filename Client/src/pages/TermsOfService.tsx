import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { BottomNav } from "../components/layout/BottomNav";

export function TermsOfService() {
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
            <span className="text-white font-medium text-lg">Terms of Service</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-[#0a0a0a] rounded-lg shadow-sm p-6 sm:p-10 space-y-6 text-gray-300">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-6">Terms of Service for Jessi Collections</h1>
          
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white">1. Acceptance of Terms</h2>
            <p>
              By accessing and using Jessi Collections, you accept and agree to be bound by the terms and provision of this agreement.
            </p>

            <h2 className="text-xl font-semibold text-white">2. Use License</h2>
            <p>
              Permission is granted to temporarily download one copy of the materials (information or software) on Jessi Collections for personal, non-commercial transitory viewing only.
            </p>

            <h2 className="text-xl font-semibold text-white">3. User Conduct</h2>
            <p>
              You agree not to use the platform in any way that is harmful, illegal, or inappropriate. You are responsible for all content you post and the consequences of doing so.
            </p>

            <h2 className="text-xl font-semibold text-white">4. Modifications</h2>
            <p>
              We reserve the right to revise these terms of service at any time without notice. By using this platform, you are agreeing to be bound by the then-current version of these terms of service.
            </p>
          </div>
        </div>
      </main>
      
      <BottomNav />
    </div>
  );
}
