"use client";

// Lib
import { setupAdmin } from "@/actions/auth/setup";
import AuthCenterLayout from "@/components/layout/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { itemVariants } from "@/lib/animations";
import { AUTH_PAGES_COPY, formatCopy } from "@/lib/config/auth-error-copy";
import { usernameRegex } from "@/lib/constants/regex-list";
import { AnimatePresence, motion } from "framer-motion";
import { AtSign, Eye, EyeOff, KeyRound, Loader2, Mail, ShieldCheck, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/lib/utils/toast";

export default function SetupForm() {
  const router = useRouter();

  const [setupToken, setSetupToken] = useState("");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!setupToken.trim()) {
      setError("Setup token is required. Check your server terminal logs.");
      return;
    }

    if (!usernameRegex.test(username)) {
      setError("Username can only contain letters, numbers, underscores, and hyphens");
      return;
    }

    if (username.length < 3) {
      setError("Username must be at least 3 characters long");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }

    const formData = new FormData();
    formData.append("setupToken", setupToken.trim());
    formData.append("name", name);
    formData.append("username", username);
    formData.append("email", email);
    formData.append("password", password);

    setLoading(true);

    try {
      await setupAdmin(formData);
      toast.success("Setup complete. Sign in with your new account.");
      router.push("/login");
    } catch (err: any) {
      if (err?.digest?.startsWith?.("NEXT_REDIRECT")) {
        throw err;
      }
      setError(err?.message || "Setup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCenterLayout
      labelsList={AUTH_PAGES_COPY.setup}
      footer={
        <p className="text-center text-muted-foreground text-sm font-medium">
          {formatCopy(AUTH_PAGES_COPY.setup.footer)}
        </p>
      }
    >
      {/* CENTER FORM AREA */}
      <div className="flex flex-col justify-center max-w-sm mx-auto w-full py-8 lg:py-0">
        <motion.div variants={itemVariants} className="mb-6">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium mb-3 border border-primary/20">
            <ShieldCheck className="size-3.5" />
            Initial setup
          </div>
          <h1 className="text-2xl leading-[1.15] tracking-[-0.02em] font-semibold mb-1.5">
            Create admin account
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {formatCopy(AUTH_PAGES_COPY.setup.subtitle)}
          </p>
        </motion.div>

        <motion.form variants={itemVariants} onSubmit={handleSubmit} className="space-y-4">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -6 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -6 }}
                className="rounded-lg bg-destructive/10 px-3.5 py-3 text-sm text-destructive border border-destructive/20 flex items-center gap-2.5"
              >
                <div className="size-1.5 rounded-full bg-destructive shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-4">
            {/* Setup Token */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="setup-token" className="text-xs font-medium text-foreground/80">
                  Setup token
                </label>
                <span className="text-xs text-muted-foreground">
                  From server logs
                </span>
              </div>
              <div className="relative group">
                <Input
                  id="setup-token"
                  type="text"
                  placeholder="Paste setup token"
                  className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 font-mono text-sm"
                  value={setupToken}
                  onChange={(e) => setSetupToken(e.target.value)}
                  required
                />
                <KeyRound className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors size-4 pointer-events-none" />
              </div>
            </div>

            {/* Name */}
            <div className="space-y-1.5">
              <label htmlFor="setup-name" className="text-xs font-medium text-foreground/80">
                Full name
              </label>
              <div className="relative group">
                <Input
                  id="setup-name"
                  type="text"
                  placeholder="Administrator name"
                  className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <User className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors size-4 pointer-events-none" />
              </div>
            </div>

            {/* Username */}
            <div className="space-y-1.5">
              <label htmlFor="setup-username" className="text-xs font-medium text-foreground/80">
                Username
              </label>
              <div className="relative group">
                <Input
                  id="setup-username"
                  type="text"
                  placeholder="admin"
                  className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ""))}
                  required
                />
                <AtSign className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors size-4 pointer-events-none" />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="setup-email" className="text-xs font-medium text-foreground/80">
                Email
              </label>
              <div className="relative group">
                <Input
                  id="setup-email"
                  type="email"
                  placeholder="admin@company.com"
                  className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors size-4 pointer-events-none" />
              </div>
            </div>

            {/* Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="setup-password" className="text-xs font-medium text-foreground/80">
                  Password
                </label>
                <div className="relative group">
                  <Input
                    id="setup-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="8+ characters"
                    className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    {showPassword ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="setup-confirm" className="text-xs font-medium text-foreground/80">
                  Confirm
                </label>
                <div className="relative group">
                  <Input
                    id="setup-confirm"
                    type={showConfirm ? "text" : "password"}
                    placeholder="Repeat password"
                    className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    aria-label={showConfirm ? "Hide confirmation password" : "Show confirmation password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    {showConfirm ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <Button
            disabled={loading}
            type="submit"
            className="rounded-lg h-11 w-full text-sm font-medium mt-2 cursor-pointer"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="size-4 animate-spin" />
                Initializing...
              </span>
            ) : "Complete setup"}
          </Button>
        </motion.form>
      </div>
    </AuthCenterLayout>
  );
}

