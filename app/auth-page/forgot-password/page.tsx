"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ArrowLeft, Mail, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Montserrat } from "next/font/google";
import { toast } from "sonner";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
})

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [email, setEmail] = useState("");

  const otpRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  const handleOtpChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    if (value && index < 3) {
      otpRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs[index - 1].current?.focus();
    }
  };

  const handleSendCode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const userEmail = formData.get("email") as string;
    setEmail(userEmail);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: userEmail,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message || "Reset code sent to your email!");
        setStep(2);
      } else {
        toast.error(data.error || "Failed to send reset code");
      }
    } catch (error) {
      console.error("Send code error:", error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const resetCode = otp.join("");

    try {
      const response = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          resetCode,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Code verified! Please set your new password.");
        setStep(3);
      } else {
        toast.error(data.error || "Invalid or expired code");
      }
    } catch (error) {
      console.error("Verify code error:", error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;
    const resetCode = otp.join("");

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          resetCode,
          password,
          confirmPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message || "Password reset successfully!");
        setTimeout(() => {
          router.push("/auth-page/login");
        }, 1500);
      } else {
        toast.error(data.error || "Failed to reset password");
      }
    } catch (error) {
      console.error("Reset password error:", error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    if (step === 1) {
      handleSendCode(e as React.FormEvent<HTMLFormElement>);
    } else if (step === 2) {
      handleVerifyCode(e);
    } else if (step === 3) {
      handleResetPassword(e as React.FormEvent<HTMLFormElement>);
    }
  };

  const inputCls =
    "h-12 px-5 text-sm rounded-full border border-neutral-300 dark:border-neutral-700 bg-background text-foreground focus-visible:ring-0 focus-visible:border-emerald-500 placeholder:text-neutral-400 dark:placeholder:text-neutral-500";

  const primaryBtn =
    "w-full h-12 mt-1 rounded-full text-sm font-bold cursor-pointer bg-[#1d8f47] hover:bg-[#22a352] text-white shadow-[0_0_24px_rgba(29,143,71,0.35)] transition-all";

  return (
    <div className="min-h-screen w-full bg-background text-foreground">

      {/* ───────── Centered: form ───────── */}
      <div className="relative flex min-h-screen flex-col px-6 py-10 sm:px-10">
        {/* Logo */}
        {/* <Link href="/" className="mx-auto inline-flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="XRP Yield Platform"
            className="h-9 w-9 rounded-full object-contain"
          />
          <span className={`${montserrat.className} text-xl font-black italic tracking-tight uppercase`}>
            XRP<span className="text-emerald-500 not-italic ml-1">YIELD</span>
          </span>
        </Link> */}

        <div className="flex flex-1 flex-col justify-center">
          <div className="w-full max-w-md mx-auto">
            {/* Header */}
            <div className="text-center">
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-foreground">
                {step === 1 && "Forgot Password"}
                {step === 2 && "Verify Code"}
                {step === 3 && "Reset Password"}
              </h1>
              <p className="text-sm md:text-base text-muted-foreground mt-1 mb-10">
                {step === 1 &&
                  "Enter your email to receive a reset code."}
                {step === 2 &&
                  "Enter the 4-digit code sent to your email."}
                {step === 3 && "Enter and confirm your new password."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* STEP 1: EMAIL */}
              {step === 1 && (
                <div className="grid gap-2">
                  <Label htmlFor="email" className="sr-only">
                    User Email
                  </Label>
                  <div className="relative">
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      className={`${inputCls} pl-12`}
                      placeholder="you@example.com"
                      required
                      disabled={isLoading}
                    />
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                  </div>
                </div>
              )}

              {/* STEP 2: OTP BOXES */}
              {step === 2 && (
                <div className="flex justify-center gap-3 py-2">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={otpRefs[idx]}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) =>
                        handleOtpChange(idx, e.target.value)
                      }
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      className="w-12 h-14 text-center text-xl font-bold border border-neutral-300 dark:border-neutral-700 rounded-2xl bg-background text-foreground focus:ring-0 focus:border-emerald-500 outline-none transition-all"
                    />
                  ))}
                </div>
              )}

              {/* STEP 3: NEW PASSWORD */}
              {step === 3 && (
                <>
                  <div className="grid gap-2">
                    <div className="relative">
                      <Label htmlFor="password" className="sr-only">
                        New Password
                      </Label>
                      <Input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        className={`${inputCls} pr-14`}
                        required
                        disabled={isLoading}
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

                  <div className="grid gap-2">
                    <div className="relative">
                      <Label htmlFor="confirmPassword" className="sr-only">
                        Confirm Password
                      </Label>
                      <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        className={`${inputCls} pr-14`}
                        required
                        disabled={isLoading}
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
                </>
              )}

              {/* Submit */}
              <Button
                type="submit"
                disabled={isLoading}
                className={primaryBtn}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : step === 3 ? (
                  "Reset Password"
                ) : (
                  "Continue"
                )}
              </Button>

              {/* Back to login */}
              <Link
                href="/auth-page/login"
                className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
              >Back to Login
              </Link>
            </form>
          </div>
        </div>

        {/* Legal footer */}
        <div className="w-full max-w-md mx-auto mt-8 text-center text-xs font-medium text-muted-foreground leading-relaxed">
          By continuing, you agree to our{" "}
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

    </div>
  );
}
