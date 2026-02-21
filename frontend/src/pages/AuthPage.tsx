import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Truck, ArrowRight, ShieldCheck, Lock } from "lucide-react";
import api from "../lib/api";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        // OAuth2 login expects form data
        const formData = new URLSearchParams();
        formData.append("username", username);
        formData.append("password", password);

        const response = await api.post("/auth/login", formData, {
          headers: { "Content-Type": "application/x-www-form-urlencoded" }
        });

        localStorage.setItem("token", response.data.access_token);
        navigate("/");
      } else {
        await api.post("/auth/register", {
          username,
          password,
          role: "staff" // Default role for registration
        });
        setIsLogin(true);
        setError("Account created! Please login.");
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <div className="glass w-full max-w-md p-10 rounded-[40px] shadow-2xl animate-fade-in">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white shadow-xl shadow-primary/20 mb-6">
            <Truck size={32} />
          </div>
          <h1 className="text-4xl font-black text-foreground mb-2">FleetFlow</h1>
          <p className="text-muted-foreground font-semibold uppercase tracking-widest text-xs">
            {isLogin ? "Welcome Back" : "Create Account"}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-bold rounded-2xl text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Username</label>
            <div className="relative">
              <input
                required
                type="text"
                className="w-full bg-muted/50 border-none rounded-2xl py-4 px-6 focus:ring-4 focus:ring-primary/10 transition-all text-foreground font-medium"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Password</label>
            <div className="relative">
              <input
                required
                type="password"
                className="w-full bg-muted/50 border-none rounded-2xl py-4 px-6 focus:ring-4 focus:ring-primary/10 transition-all text-foreground font-medium"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-5 rounded-3xl font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {loading ? "Processing..." : isLogin ? "Sign In" : "Register"}
            {!loading && <ArrowRight size={20} />}
          </button>
        </form>

        <div className="mt-10 text-center space-y-4">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-muted-foreground text-sm font-bold hover:text-primary transition-colors"
          >
            {isLogin ? "New here? Create an account" : "Already have an account? Sign in"}
          </button>

          <div className="flex items-center justify-center gap-6 pt-6 border-t">
            <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase opacity-50">
              <ShieldCheck size={12} />
              Secure Link
            </div>
            <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase opacity-50">
              <Lock size={12} />
              256-bit AES
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
