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
          <label className="text-sm font-semibold ml-1 text-foreground/70">Full Name</label>
          <div className="relative group">
            <Input
              type="text"
              placeholder="John Doe"
              className="h-13 rounded-2xl pl-4 pr-12 transition-all duration-300 bg-muted/40 border-border/50 focus:bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary shadow-xs"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              required
            />
            <User className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors w-5 h-5 pointer-events-none" />
          </div>
        </div>

        {/* Username */}
        <div className="space-y-1.5">
          <label className="text-sm font-semibold ml-1 text-foreground/70">Username</label>
          <div className="relative group">
            <Input
              type="text"
              placeholder="johndoe"
              className="h-13 rounded-2xl pl-4 pr-12 transition-all duration-300 bg-muted/40 border-border/50 focus:bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary shadow-xs"
              value={username}
              onChange={(e) => onUsernameChange(e.target.value.toLowerCase().replace(/\s+/g, ""))}
              required
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
              {checkingUsername && <Loader2 className="w-5 h-5 text-primary animate-spin" />}
              {!checkingUsername && usernameAvailable === true && (
                <Check className="w-5 h-5 text-emerald-500 animate-in fade-in zoom-in-50 duration-200" />
              )}
              {!checkingUsername && usernameAvailable === false && (
                <X className="w-5 h-5 text-destructive animate-in fade-in zoom-in-50 duration-200" />
              )}
              {!checkingUsername && usernameAvailable === null && (
                <User className="w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              )}
            </div>
          </div>
          {username && (
            <div className="text-xs ml-1 transition-all duration-200">
              {checkingUsername && (
                <span className="text-muted-foreground animate-pulse">Checking username availability...</span>
              )}
              {!checkingUsername && usernameAvailable === true && (
                <span className="text-emerald-500 font-medium">Username is available!</span>
              )}
              {!checkingUsername && usernameAvailable === false && (
                <span className="text-destructive font-medium">
                  {username.length < 3
                    ? "Username must be at least 3 characters"
                    : !usernameRegex.test(username)
                    ? "Only alphanumeric characters, underscores, and hyphens allowed"
                    : "Username is already taken"}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label className="text-sm font-semibold ml-1 text-foreground/70">Email Address</label>
          <div className="relative group">
            <Input
              type="email"
              placeholder="name@company.com"
              className="h-13 rounded-2xl pl-4 pr-12 transition-all duration-300 bg-muted/40 border-border/50 focus:bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary shadow-xs"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              required
            />
            <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors w-5 h-5 pointer-events-none" />
          </div>
        </div>

        {/* Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold ml-1 text-foreground/70">Password</label>
            <div className="relative group">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="h-13 rounded-2xl pl-4 pr-12 transition-all duration-300 bg-muted/40 border-border/50 focus:bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary shadow-xs"
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors group-focus-within:text-primary cursor-pointer"
              >
                {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold ml-1 text-foreground/70">Confirm</label>
            <div className="relative group">
              <Input
                type={showConfirm ? "text" : "password"}
                placeholder="••••••••"
                className="h-13 rounded-2xl pl-4 pr-12 transition-all duration-300 bg-muted/40 border-border/50 focus:bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary shadow-xs"
                value={confirmPassword}
                onChange={(e) => onConfirmPasswordChange(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors group-focus-within:text-primary cursor-pointer"
              >
                {showConfirm ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      <Button
        type="submit"
        className="relative rounded-2xl h-14 w-full text-lg font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-300 active:scale-[0.98] mt-4 cursor-pointer gap-2"
      >
        <span>Continue</span>
        <ArrowRight className="w-5 h-5" />
      </Button>
    </form>
  );
}
