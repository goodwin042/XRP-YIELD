"use client";

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { Montserrat } from "next/font/google"
import { toast } from "sonner"
import { signIn } from "next-auth/react"

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
})

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [lastUsedMethod, setLastUsedMethod] = useState<string | null>(null);
  const [callbackUrl, setCallbackUrl] = useState('/user-dashboard/dashboard');

  useEffect(() => {
    // Check which login method was used last
    const lastMethod = localStorage.getItem('lastLoginMethod');
    if (lastMethod) {
      setLastUsedMethod(lastMethod);
    }

    // Get callbackUrl from URL params
    const urlParams = new URLSearchParams(window.location.search);
    const callback = urlParams.get('callbackUrl');
    if (callback) {
      setCallbackUrl(callback);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Store user data in localStorage for KYC and other pages
        if (data.user) {
          const userData = {
            id: data.user._id || data.user.id,
            username: data.user.username || data.user.fullName,
            email: data.user.email
          };
          localStorage.setItem('user', JSON.stringify(userData));
        }

        // Store last login method
        localStorage.setItem('lastLoginMethod', 'credentials');

        toast.success(data.message || 'Login successful!');
        setTimeout(() => {
          router.push(callbackUrl);
        }, 1000);
      } else {
        toast.error(data.error || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      // Store last login method before redirect
      localStorage.setItem('lastLoginMethod', 'google');
      await signIn('google', {
        callbackUrl: callbackUrl,
      });
    } catch (error) {
      console.error('Google sign-in error:', error);
      toast.error('An error occurred with Google sign-in');
      setIsGoogleLoading(false);
    }
  };

  const socialBtn =
    "h-11 w-full rounded-2xl cursor-pointer bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-foreground border border-neutral-200 dark:border-neutral-700 transition-all";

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
                Welcome Back
              </h1>
              <p className="text-sm md:text-base text-muted-foreground mt-1 mb-10">
                Login to your account
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Email */}
              <div className="grid gap-2">
                <Label htmlFor="email" className="sr-only">
                  Email or Username
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="text"
                  placeholder="email or username"
                  disabled={isLoading}
                  required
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

                <div className="flex justify-end">
                  <Link
                    href="/auth-page/forgot-password"
                    className={`text-sm font-semibold ${accentLink}`}
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>

              {/* Submit */}
              <div className="relative">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className={primaryBtn}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
                {lastUsedMethod === 'credentials' && (
                  <span className="absolute -top-2 -right-2 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full font-medium">
                    LAST USED
                  </span>
                )}
              </div>

              {/* Divider */}
              <div className="relative text-center text-xs font-medium my-1 after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-neutral-200 dark:after:border-neutral-700">
                <span className="relative z-10 bg-background px-3 text-muted-foreground">
                  or continue with
                </span>
              </div>

              {/* Social: Google only, full width */}
              <Button
                type="button"
                className={`${socialBtn} relative`}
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
                {lastUsedMethod === 'google' && (
                  <span className="absolute -top-2 -right-1 bg-green-500 text-white text-[8px] font-bold px-2 py-0.5 rounded-full">
                    LAST USED
                  </span>
                )}
              </Button>

              {/* Register link */}
              <div className="text-center text-sm font-medium text-muted-foreground mt-3">
                Don&apos;t have an account?{" "}
                <Link href="/auth-page/register" className={accentLink}>
                  Sign up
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

    </div>
  );
}
