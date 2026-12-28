"use client";

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { Eye, EyeOff, Loader2, Mail } from "lucide-react"
import { Montserrat } from "next/font/google"
import { toast } from "sonner"
import { signIn } from "next-auth/react"

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
})

export default function SignupPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const referralInputRef = useRef<HTMLInputElement>(null);

  // Email verification step
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyEmail, setVerifyEmail] = useState("");
  const [verifyCode, setVerifyCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const pendingPayloadRef = useRef<Record<string, unknown> | null>(null);

  const persistReferralCode = (code: string) => {
    localStorage.setItem("referral_code", code);
    document.cookie = `referral_code=${encodeURIComponent(code)}; path=/; max-age=2592000; samesite=lax`;
  };

  const readStoredReferralCode = (): string => {
    const stored = localStorage.getItem("referral_code");
    if (stored) return stored;
    const match = document.cookie.match(/(?:^|;\s*)referral_code=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : "";
  };

  // Capture referral code from ?ref= so it survives until signup completes,
  // then prefill the optional referral field (?ref wins over stored values)
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref");
    const code = ref || readStoredReferralCode();
    if (!code) return;
    if (ref) persistReferralCode(ref);
    if (referralInputRef.current) referralInputRef.current.value = code;
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const username = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;
    const phone = formData.get('phone') as string;
    const referralInput = ((formData.get('referralCode') as string) || '').trim();
    if (referralInput) persistReferralCode(referralInput);

    const payload = {
      username,
      email,
      password,
      confirmPassword,
      phone,
      ref: referralInput || (typeof window !== "undefined" ? localStorage.getItem("referral_code") || undefined : undefined),
    };

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.requiresVerification) {
        // Step 1 done — account is only created after the email code is verified
        pendingPayloadRef.current = payload;
        setVerifyEmail(data.email || email);
        setVerifyCode("");
        setVerifyOpen(true);
        toast.success('Verification code sent — check your email');
      } else if (response.ok) {
        toast.success(data.message || 'Account created successfully!');
        setTimeout(() => {
          router.push('/user-dashboard/dashboard');
        }, 1500);
      } else {
        toast.error(data.error || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = verifyCode.trim();
    if (code.length !== 6) {
      toast.error('Enter the 6-digit code from your email');
      return;
    }

    setIsVerifying(true);
    try {
      const response = await fetch('/api/auth/register/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: verifyEmail, code }),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        toast.success('Email verified — welcome aboard!');
        setVerifyOpen(false);
        setTimeout(() => {
          router.push('/user-dashboard/dashboard');
        }, 800);
      } else {
        toast.error(data.error || 'Invalid verification code');
        setVerifyCode("");
      }
    } catch (error) {
      console.error('Verification error:', error);
      toast.error('Verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendCode = async () => {
    const payload = pendingPayloadRef.current;
    if (!payload) return;

    setIsResending(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (response.ok) {
        toast.success('A new verification code was sent');
      } else {
        toast.error(data.error || 'Could not resend code');
      }
    } catch {
      toast.error('Could not resend code. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      await signIn('google', {
        callbackUrl: '/user-dashboard/dashboard',
      });
    } catch (error) {
      console.error('Google sign-in error:', error);
      toast.error('An error occurred with Google sign-in');
      setIsGoogleLoading(false);
    }
  };

  const socialBtn =
    "h-11 w-full rounded-2xl cursor-pointer bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-foreground border border-neutral-200 dark:border-neutral-700 transition-all flex items-center justify-center";

  const primaryBtn =
    "w-full h-12 mt-1 rounded-full text-sm font-bold cursor-pointer bg-[#1d8f47] hover:bg-[#22a352] text-white shadow-[0_0_24px_rgba(29,143,71,0.35)] transition-all";

  const inputCls =
    "h-12 px-5 text-sm rounded-full border border-neutral-300 dark:border-neutral-700 bg-background text-foreground focus-visible:ring-0 focus-visible:border-emerald-500 placeholder:text-neutral-400 dark:placeholder:text-neutral-500";

  const accentLink =
    "font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 transition-colors";

  return (
    <div className="min-h-screen w-full bg-background text-foreground">

      {/* ───────── Centered: form ───────── */}
      <div className="relative flex min-h-screen flex-col px-6 py-10 sm:px-10">
        {/* Logo */}
        <Link href="/" className="mx-auto inline-flex items-center gap-2.5">
          {/* <img
            src="/logo.png"
            alt="XRP Yield Platform"
            className="h-9 w-9 rounded-full object-contain"
          /> */}
          <span className={`${montserrat.className} text-lg font-black italic tracking-tight uppercase`}>
            XRP<span className="text-emerald-500 not-italic ml-1">YIELD</span>
          </span>
        </Link>

        <div className="flex flex-1 flex-col justify-center">
          <div className="w-full max-w-md mx-auto">
            <div className="text-center">
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-foreground">
                Create Account
              </h1>
              <p className="text-sm md:text-base text-muted-foreground mt-1 mb-10">
                Enter your details below to get started
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Username */}
              <div className="grid gap-2">
                <Label htmlFor="name" className="sr-only">
                  Username
                </Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="username"
                  disabled={isLoading}
                  required
                  className={inputCls}
                />
              </div>

              {/* Email */}
              <div className="grid gap-2">
                <Label htmlFor="email" className="sr-only">
                  User Email
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  disabled={isLoading}
                  required
                  className={inputCls}
                />
              </div>

              {/* Phone Number */}
              <div className="grid gap-2">
                <Label htmlFor="phone" className="sr-only">
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  placeholder="Phone number e.g. +000 000 000 0000"
                  disabled={isLoading}
                  required
                  autoComplete="tel"
                  className={inputCls}
                />
              </div>

              {/* Password */}
              <div className="grid gap-2">
                <div className="relative">
                  <Label htmlFor="password" className="sr-only">
                    Password
                  </Label>
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    disabled={isLoading}
                    required
                    className={`${inputCls} pr-14`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-5 flex items-center text-neutral-500 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-neutral-200 focus:outline-none cursor-pointer"
                    tabIndex={-1}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="grid gap-2">
                <div className="relative">
                  <Label htmlFor="confirmPassword" className="sr-only">
                    Confirm Password
                  </Label>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    disabled={isLoading}
                    required
                    className={`${inputCls} pr-14`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-5 flex items-center text-neutral-500 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-neutral-200 focus:outline-none cursor-pointer"
                    tabIndex={-1}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Referral code (optional) */}
              <div className="grid gap-2">
                <Label htmlFor="referralCode" className="text-xs font-semibold text-muted-foreground">
                  Referral code <span className="font-normal opacity-70">(optional)</span>
                </Label>
                <Input
                  id="referralCode"
                  name="referralCode"
                  type="text"
                  placeholder="Enter referral code"
                  ref={referralInputRef}
                  onChange={(e) => {
                    const trimmed = e.target.value.trim();
                    if (trimmed) persistReferralCode(trimmed);
                  }}
                  disabled={isLoading}
                  autoComplete="off"
                  className={inputCls}
                />
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={isLoading}
                className={primaryBtn}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>

              {/* Divider */}
              <div className="relative text-center text-xs font-medium my-1 after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-neutral-200 dark:after:border-neutral-700">
                <span className="relative z-10 bg-background px-3 text-muted-foreground">
                  or continue with
                </span>
              </div>

              {/* Social: Google only, full width */}
              <Button
                type="button"
                className={socialBtn}
                onClick={handleGoogleSignIn}
                disabled={isGoogleLoading || isLoading}
              >
                {isGoogleLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <svg className="h-5 w-5" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                    <path
                      fill="#FFC107"
                      d="M43.611 20.083H42V20H24v8h11.303C33.655 32.657 29.207 36 24 36c-6.627 0-12-5.373-12-12S17.373 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.27 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
                    />
                    <path
                      fill="#FF3D00"
                      d="M6.306 14.691l6.571 4.819C14.655 16.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.27 4 24 4c-7.682 0-14.348 4.337-17.694 10.691z"
                    />
                    <path
                      fill="#4CAF50"
                      d="M24 44c5.104 0 9.799-1.957 13.355-5.145l-6.169-5.22C29.125 35.091 26.673 36 24 36c-5.186 0-9.623-3.326-11.283-7.946l-6.52 5.025C9.505 39.556 16.227 44 24 44z"
                    />
                    <path
                      fill="#1976D2"
                      d="M43.611 20.083H42V20H24v8h11.303c-1.058 2.996-3.202 5.379-6.117 6.635l6.169 5.22C38.999 36.564 44 31 44 24c0-1.341-.138-2.65-.389-3.917z"
                    />
                  </svg>
                )}
                <span className="ml-2.5 text-sm font-semibold">
                  {isGoogleLoading ? "Connecting..." : "Continue with Google"}
                </span>
              </Button>

              {/* Sign In link */}
              <div className="text-center text-sm font-medium text-muted-foreground mt-3">
                Already have an account?{" "}
                <Link href="/auth-page/login" className={accentLink}>
                  Sign in
                </Link>
              </div>
            </form>
          </div>
        </div>

        {/* Legal footer */}
        <div className="w-full max-w-md mx-auto mt-8 text-center text-xs font-medium text-muted-foreground leading-relaxed">
          By clicking continue, you agree to our{" "}
          <Link href="/landing-page/terms" className="font-semibold text-foreground hover:text-foreground/80 transition-colors">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/landing-page/privacy" className="font-semibold text-foreground hover:text-foreground/80 transition-colors">
            Privacy Policy
          </Link>
          .
        </div>
      </div>

      {/* ───────── Email verification modal ───────── */}
      {verifyOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
          onClick={() => setVerifyOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-neutral-200 bg-background p-8 dark:border-neutral-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10">
                <Mail className="h-6 w-6 text-emerald-500" />
              </div>
              <h2 className="text-xl font-extrabold tracking-tight text-foreground">
                Check your email
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                We sent a 6-digit verification code to{" "}
                <span className="font-semibold text-foreground">{verifyEmail}</span>
              </p>
            </div>

            <form onSubmit={handleVerify} className="mt-6 flex flex-col gap-4">
              <Input
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="••••••"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                required
                className={`${inputCls} py-4 text-center text-2xl font-bold tracking-[0.5em]`}
              />

              <Button
                type="submit"
                disabled={isVerifying || verifyCode.length !== 6}
                className={primaryBtn}
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify & Create Account"
                )}
              </Button>

              <div className="flex items-center justify-between text-xs font-medium">
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={isResending}
                  className="cursor-pointer font-semibold text-emerald-600 transition-colors hover:text-emerald-500 disabled:opacity-50 dark:text-emerald-400"
                >
                  {isResending ? "Sending..." : "Didn't get it? Resend"}
                </button>
                <button
                  type="button"
                  onClick={() => setVerifyOpen(false)}
                  className="cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
                >
                  Wrong email? Go back
                </button>
              </div>

              <p className="text-center text-[11px] text-muted-foreground">
                Code expires in 15 minutes
              </p>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
