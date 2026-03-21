// src/pages/LoginPage.tsx
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Store, Eye, EyeOff } from "lucide-react";
import { loginSeller } from "../services/api";
import { useAuth } from "../context/authContext";

const SUPER_ADMIN_PHONE = "+255626178632";

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    phoneNumber: "",
    password: "",
    rememberMe: false,
  });

  function normalizePhone(phone?: string | null) {
    if (!phone) return "";
    return phone.replace(/\s+/g, "").replace(/[^\d+]/g, "");
  }

  // Effect-based redirection to avoid race conditions with context state
  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const isSuperAdmin =
      user?.role === "super_admin" ||
      user?.is_super_admin === true ||
      normalizePhone(user?.phone ?? user?.whatsapp_number) ===
        normalizePhone(SUPER_ADMIN_PHONE);

    if (isSuperAdmin) {
      navigate("/admin", { replace: true });
      return;
    }

    if (user?.role === "customer") {
      navigate("/", { replace: true });
      return;
    }

    if (!user.is_profile_complete) {
      navigate("/seller/register", { replace: true });
    } else {
      navigate("/seller/dashboard", { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { phoneNumber, password } = formData;
      const data = await loginSeller(phoneNumber, password);
      // Expecting { message, token, seller }
      const { token, seller } = data;
      if (!token) throw new Error("No token received");

      // store token and seller in context (handles localStorage too)
      // The useEffect above will handle redirection once the context updates
      login(token, seller);
    } catch (err: any) {
      console.error("Login error:", err);
      alert(err?.message || "Login failed. Check credentials and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    } as any);
  };

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col">
      {/* Header */}
      <header className="bg-[#0a0a0a] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link
              to="/"
              className="p-2 hover:bg-[#050505] rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <span className="text-white">Login</span>
            <div className="w-10"></div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-md w-full">
          {/* Logo & Welcome */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-gold-500 to-gold-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <Store className="w-8 h-8 text-zinc-100" />
            </div>
            <h1 className="text-white mb-2">Welcome Back!</h1>
            <p className="text-white">
              Login to continue selling
            </p>
          </div>

          {/* Login Form */}
          <div className="bg-[#0a0a0a] rounded-lg shadow-lg p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Phone */}
              <div>
                <label
                  htmlFor="phoneNumber"
                  className="block text-white mb-2"
                >
                  Phone Number
                </label>
                <input
                  type="text"
                  id="phoneNumber"
                  name="phoneNumber"
                  required
                  placeholder="+255712345678"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-[#0a0a0a] text-white border border-[#333] rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500"
                />
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-white mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    required
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-[#0a0a0a] text-white border border-[#333] rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="rememberMe"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                    className="w-4 h-4 text-white rounded focus:ring-2 focus:ring-gold-500"
                  />
                  <label htmlFor="rememberMe" className="text-white text-sm">
                    Remember me
                  </label>
                </div>
                <a
                  href="#"
                  className="text-white hover:text-gray-400 text-sm"
                >
                  Forgot Password?
                </a>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-3 bg-gold-600 text-[#1e1e1e] rounded-lg hover:bg-gold-700 transition-colors disabled:opacity-60"
              >
                {loading ? "Logging in..." : "Login"}
              </button>
            </form>

            {/* Sign Up Link */}
            <div className="mt-6 text-center">
              <p className="text-white">
                Don't have an account?{" "}
                <Link
                  to="/signup"
                  className="text-white hover:text-gray-400"
                >
                  Sign Up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
