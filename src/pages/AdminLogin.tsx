import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, ArrowLeft } from "lucide-react";
import { verifyAdminPassword, setAdminPassword } from "@/lib/adminApi";

const AdminLogin = () => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const valid = await verifyAdminPassword(password);
      if (valid) {
        setAdminPassword(password);
        navigate("/admin/dashboard");
      } else {
        setError("Invalid password");
      }
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center p-6 relative">
      <Link
        to="/"
        className="absolute top-6 left-6 flex items-center gap-1.5 font-body text-sm text-muted-foreground hover:text-primary transition-colors tracking-[0.05em]"
      >
        <ArrowLeft size={14} /> Back to Home
      </Link>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 border border-primary/30 flex items-center justify-center mx-auto mb-4">
            <Lock size={24} className="text-primary" />
          </div>
          <h1 className="font-heading text-2xl text-secondary-foreground">Admin Panel</h1>
          <p className="font-body text-xs text-secondary-foreground/40 mt-1">Atelier Kalyanam</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            placeholder="Enter admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full font-body text-sm bg-charcoal-light border border-charcoal-light px-4 py-3 text-secondary-foreground placeholder:text-secondary-foreground/30 focus:outline-none focus:border-primary transition-colors"
            required
          />
          {error && <p className="font-body text-xs text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full font-body text-xs tracking-[0.3em] uppercase py-3 bg-primary text-primary-foreground hover:bg-primary/90 transition-all disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Sign In"}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
