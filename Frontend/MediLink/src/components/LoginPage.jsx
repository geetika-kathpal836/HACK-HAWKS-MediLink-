import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card } from "./ui/card";
import { Heart, LinkIcon } from "lucide-react";
import { toast } from "sonner";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      let result;
      try {
        result = await response.json();
      } catch {
        result = { message: "Unexpected error occurred" };
      }

      if (response.ok) {
        toast.success(result.message || "Login successful!");

        // ✅ Navigate based on user role and ID
        if (result.role === "hospital") {
          if (!result.verified) {
            toast.error("❌ Hospital is not verified by admin yet.");
            return;
          }
          navigate(`/hospital/${result.id}`);
        } else if (result.role === "patient") {
          navigate(`/patient/${result.id}`);
        } else if (result.role === "doctor") {
          navigate(`/doctor/${result.id}`);
        } else {
          toast.error("Unknown user role. Contact admin.");
        }
      } else {
        const msg = result.message?.toLowerCase() || "";

        if (msg.includes("invalid password")) {
          toast.error("❌ Incorrect password. Try again.");
        } else if (msg.includes("no user")) {
          toast.error("🚫 No user exists. Please create an account first.");
        } else if (msg.includes("not verified")) {
          toast.error("🏥 Hospital not verified. Wait for admin approval.");
        } else {
          toast.error(result.message || "Login failed. Please try again.");
        }
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error("⚠️ Server error. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#00BFA6]/10 via-white to-[#2196F3]/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <Heart className="w-8 h-8 fill-current text-[#00BFA6]" />
            <LinkIcon className="w-6 h-6 text-[#00BFA6]" />
            <span className="text-2xl text-gray-900 font-semibold">
              MediLink
            </span>
          </Link>
          <p className="text-gray-600">Sign in to your account</p>
        </div>

        {/* Card */}
        <Card className="p-8 shadow-xl">
          <div className="mb-6 text-center">
            <h3 className="text-gray-900 mb-2 text-lg font-semibold">
              Sign In
            </h3>
            <p className="text-sm text-gray-600">
              Enter your credentials to access your dashboard
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1"
              />
            </div>

            {/* Forgot Password Link */}
            <div className="text-right text-sm">
              <Link
                to="/forgot"
                className="text-[#00BFA6] hover:underline transition-colors"
              >
                Forgot Password?
              </Link>
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-[#00BFA6] to-[#2196F3] hover:opacity-90"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            Don't have an account?{" "}
            <Link to="/signup" className="text-[#00BFA6] hover:underline">
              Sign up
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
