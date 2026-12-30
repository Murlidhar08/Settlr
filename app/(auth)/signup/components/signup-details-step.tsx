"use client";

import { useState } from "react";
import { ArrowRight, Check, Eye, EyeOff, Loader2, Mail, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usernameRegex } from "@/lib/constants/regex-list";

export interface SignupDetailsStepProps {
  name: string;
  onNameChange: (value: string) => void;
  username: string;
  onUsernameChange: (value: string) => void;
  email: string;
  onEmailChange: (value: string) => void;
  password: string;
  onPasswordChange: (value: string) => void;
  confirmPassword: string;
  onConfirmPasswordChange: (value: string) => void;
  usernameAvailable: boolean | null;
  checkingUsername: boolean;
  onContinue: (e: React.FormEvent) => void;
}

export function SignupDetailsStep({
  name,
  onNameChange,
  username,
  onUsernameChange,
  email,
  onEmailChange,
  password,
  onPasswordChange,
  confirmPassword,
  onConfirmPasswordChange,
  usernameAvailable,
  checkingUsername,
  onContinue,
}: SignupDetailsStepProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <form onSubmit={onContinue} className="space-y-4">
      <div className="space-y-4">
        {/* Name */}
        <div className="space-y-1.5">
          <label htmlFor="signup-name" className="text-xs font-medium text-foreground/80">
            Full name
          </label>
          <div className="relative group">
            <Input
              id="signup-name"
              type="text"
              placeholder="Alex Patel"
              className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              required
            />
            <User className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors size-4 pointer-events-none" />
          </div>
        </div>

        {/* Username */}
        <div className="space-y-1.5">
          <label htmlFor="signup-username" className="text-xs font-medium text-foreground/80">
            Username
          </label>
          <div className="relative group">
            <Input
              id="signup-username"
              type="text"
              placeholder="alexpatel"
              className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
              value={username}
              onChange={(e) => onUsernameChange(e.target.value.toLowerCase().replace(/\s+/g, ""))}
              required
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
              {checkingUsername && <Loader2 className="size-4 text-primary animate-spin" />}
              {!checkingUsername && usernameAvailable === true && (
                <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
              )}
              {!checkingUsername && usernameAvailable === false && (
                <X className="size-4 text-destructive" />
              )}
              {!checkingUsername && usernameAvailable === null && (
                <User className="size-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              )}
            </div>
          </div>
          {username && (
            <div className="text-xs">
              {checkingUsername && (
                <span className="text-muted-foreground">Checking availability...</span>
              )}
              {!checkingUsername && usernameAvailable === true && (
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">Available</span>
              )}
              {!checkingUsername && usernameAvailable === false && (
                <span className="text-destructive font-medium">
                  {username.length < 3
                    ? "Use at least 3 characters"
                    : !usernameRegex.test(username)
                    ? "Letters, numbers, underscores, and hyphens only"
                    : "Username is already taken"}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label htmlFor="signup-email" className="text-xs font-medium text-foreground/80">
            Email
          </label>
          <div className="relative group">
            <Input
              id="signup-email"
              type="email"
              placeholder="name@company.com"
              className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              required
            />
            <Mail className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors size-4 pointer-events-none" />
          </div>
        </div>

        {/* Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="signup-password" className="text-xs font-medium text-foreground/80">
              Password
            </label>
            <div className="relative group">
              <Input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                placeholder="8+ characters"
                className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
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
            <label htmlFor="signup-confirm" className="text-xs font-medium text-foreground/80">
              Confirm
            </label>
            <div className="relative group">
              <Input
                id="signup-confirm"
                type={showConfirm ? "text" : "password"}
                placeholder="Repeat password"
                className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                value={confirmPassword}
                onChange={(e) => onConfirmPasswordChange(e.target.value)}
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
        type="submit"
        className="rounded-lg h-11 w-full text-sm font-medium transition-colors duration-150 active:scale-[0.98] mt-2 cursor-pointer gap-2"
      >
        <span>Continue</span>
        <ArrowRight className="size-4" />
      </Button>
    </form>
  );
}
