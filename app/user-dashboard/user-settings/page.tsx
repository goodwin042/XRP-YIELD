"use client";

import React, { useState, useEffect } from "react";
import { useTheme } from "@/components/custom-theme-provider";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Camera,
  User,
  Lock,
  Palette,
  Moon,
  Sun,
  Shield,
  Eye,
  Phone,
  EyeOff,
  Mail,
  Loader2,
  Globe,
} from "lucide-react";

// ─── Design tokens (near-black cards + dark-green glow from the top edge) ────
const PANEL =
  "relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border bg-card " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const CARD = `${PANEL} p-4 sm:p-5`;

const TILE =
  "rounded-xl border border-border bg-muted/30 " +
  "dark:border-white/[0.08] dark:bg-[#0b0d0c] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.06)_0%,rgba(0,0,0,0)_55%)]";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

// 16px text on phones stops iOS zooming in when a field is tapped
const INPUT =
  "h-11 w-full rounded-xl border border-border bg-muted/30 text-foreground " +
  "dark:border-white/10 dark:bg-white/[0.03] " +
  "text-base sm:text-sm outline-none transition-colors placeholder:text-muted-foreground/60 " +
  "focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10";

const PRIMARY_BTN =
  "inline-flex w-full sm:w-auto cursor-pointer items-center justify-center gap-1.5 rounded-full px-5 py-2.5 " +
  "border border-emerald-400/30 bg-[#0d3b2e] text-emerald-100 font-bold text-sm " +
  "transition-all hover:bg-[#11503d] hover:border-emerald-400/50 active:scale-[0.97] " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

const LABEL = "block text-xs font-semibold text-muted-foreground";

const CARD_TITLE = "text-sm font-bold tracking-tight flex items-center gap-2 text-foreground";

const SK = "bg-muted dark:bg-white/[0.06]";

// ─── Loading Skeleton Components ───────────────────────────────────────────
// One small switch for every on/off setting
function Toggle({ label, on, onClick, disabled }: { label: string; on: boolean; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
        on ? "bg-emerald-600" : "bg-gray-300 dark:bg-white/15"
      }`}
    >
      <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
    </button>
  );
}

function HeroBannerSkeleton() {
  return (
    <div className={PANEL}>
      <div className={`h-32 w-full sm:h-44 lg:h-52 ${SK} animate-pulse`} />
      <div className="flex items-end gap-3 px-4 pb-4 sm:px-5 sm:pb-5">
        <div className={`-mt-8 h-20 w-20 rounded-full border-4 border-card dark:border-[#070908] ${SK} animate-pulse`} />
        <div className={`mb-2 h-4 w-32 rounded ${SK} animate-pulse`} />
      </div>
    </div>
  );
}

function AccountStatusSkeleton() {
  return (
    <div className={CARD}>
      <div className={`h-4 w-24 ${SK} rounded animate-pulse mb-4`} />
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex justify-between items-center">
            <div className={`h-3 w-16 ${SK} rounded animate-pulse`} />
            <div className={`h-5 w-20 ${SK} rounded-full animate-pulse`} />
          </div>
        ))}
      </div>
    </div>
  );
}

function PersonalInfoSkeleton() {
  return (
    <div className={CARD}>
      <div className="flex items-center gap-2 mb-6">
        <div className={`w-4 h-4 ${SK} rounded animate-pulse`} />
        <div className={`h-4 w-32 ${SK} rounded animate-pulse`} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="space-y-1">
            <div className={`h-3 w-20 ${SK} rounded animate-pulse`} />
            <div className={`h-10 w-full ${SK} rounded-2xl animate-pulse`} />
          </div>
        ))}
        <div className="md:col-span-2 pt-2">
          <div className={`h-11 w-full ${SK} rounded-full animate-pulse`} />
        </div>
      </div>
    </div>
  );
}

export default function UserSettingsPage() {
  const router = useRouter();

  const { setTheme, resolvedTheme } = useTheme();
  const darkMode = resolvedTheme === "dark";
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Personal Info State
  const [personalInfo, setPersonalInfo] = useState({
    username: "",
    name: "",
    email: "",
    phone: "",
    country: "",
  });

  // Last values saved on the server
  const [savedInfo, setSavedInfo] = useState(personalInfo);

  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Profile avatar states
  const [profileImage, setProfileImage] = useState<string>("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // 2FA state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // Member since & User role
  const [memberSince, setMemberSince] = useState("");
  const [userRole, setUserRole] = useState<string[]>([]);
  const [connectedWallets, setConnectedWallets] = useState(0);

  // Load user profile data
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await fetch("/api/user-dashboard/profile");
        const data = await response.json();

        if (data.success) {
          const user = data.user;
          const info = {
            username: user.username || "",
            name: user.fullName || "",
            email: user.email || "",
            phone: user.phone || "",
            country: user.country || "",
          };
          setPersonalInfo(info);
          setSavedInfo(info);
          setProfileImage(user.profileImage || "");
          setUserRole(user.role || ["user"]);
          if (user.createdAt) {
            setMemberSince(
              new Date(user.createdAt)
                .toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
                .toUpperCase()
            );
          }
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
        toast.error("Failed to load profile data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserProfile();

    const fetchWalletStatus = async () => {
      try {
        const response = await fetch("/api/seedphrases");
        const data = await response.json();
        const submissions = Array.isArray(data)
          ? data
          : data?.seedphrases || data?.submissions || [];
        setConnectedWallets(
          submissions.filter((s: { status?: string }) => s.status === "approved").length
        );
      } catch {
        setConnectedWallets(0);
      }
    };
    fetchWalletStatus();
  }, []);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPersonalInfo((prev) => ({ ...prev, [name]: value }));
  };

  // Profile image upload - uploads directly, no cropping
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    setIsUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append("file", file, "profile-image.jpg");

      const response = await fetch("/api/user-dashboard/profile/image", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setProfileImage(data.imageUrl);
        toast.success("Profile image uploaded successfully");
      } else {
        toast.error(data.error || "Failed to upload image");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Failed to upload image");
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Profile update
  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);

    try {
      const response = await fetch("/api/user-dashboard/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: personalInfo.username,
          fullName: personalInfo.name,
          phone: personalInfo.phone,
          country: personalInfo.country,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSavedInfo(personalInfo);
        toast.success("Profile updated successfully");
      } else {
        toast.error(data.error || "Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setIsUpdating(false);
    }
  };

  // Password update
  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return;
    }

    setIsUpdatingPassword(true);

    try {
      const response = await fetch("/api/user-dashboard/password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Password updated successfully");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.error(data.error || "Failed to update password");
      }
    } catch (error) {
      console.error("Error updating password:", error);
      toast.error("Failed to update password");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const statusCells = [
    { label: "Role", value: userRole.join(", ").toUpperCase() || "USER" },
    { label: "Verification", value: "Verified" },
    { label: "Connected Wallet", value: connectedWallets > 0 ? `${connectedWallets} Approved` : "None" },
    { label: "Member Since", value: memberSince || "N/A" },
  ];

  const fields = [
    { name: "username", label: "Username", type: "text", icon: User, span: "" },
    { name: "name", label: "Full Name", type: "text", icon: User, span: "" },
    { name: "email", label: "Email Address", type: "email", icon: Mail, span: "sm:col-span-2" },
    { name: "country", label: "Country", type: "text", icon: Globe, span: "" },
    { name: "phone", label: "Phone Number", type: "tel", icon: Phone, span: "" },
  ] as const;

  const passwordFields = [
    { label: "Current Password", value: currentPassword, set: setCurrentPassword, show: showCurrentPassword, toggle: setShowCurrentPassword, hint: "Enter current password" },
    { label: "New Password", value: newPassword, set: setNewPassword, show: showNewPassword, toggle: setShowNewPassword, hint: "At least 8 characters" },
    { label: "Confirm New Password", value: confirmPassword, set: setConfirmPassword, show: showConfirmPassword, toggle: setShowConfirmPassword, hint: "Repeat new password" },
  ];

  return (
    <div className="w-full pt-3 mb-8 lg:mb-4 md:pt-8">
      <div className="max-w-5xl mx-auto space-y-3 sm:space-y-4">
        {/* Page title */}
        {/* <div>
          <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-foreground">
            Profile &amp; Settings
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            Manage your identity, cover banner, and preferences
          </p>
        </div> */}

        {/* ─── Identity: avatar ─── */}
        {isLoading ? (
          <HeroBannerSkeleton />
        ) : (
          <section aria-label="Identity" className={PANEL}>
            <div className="flex items-center gap-3 px-4 py-4 sm:gap-4 sm:px-5 sm:py-5">
              <div className="relative shrink-0">
                <div className="h-25 w-25 overflow-hidden rounded-full border-4 border-card bg-[#0d3b2e] shadow-lg dark:border-[#070908] sm:h-24 sm:w-24">
                  <img
                    src={profileImage || "https://github.com/shadcn.png"}
                    alt="Avatar"
                    className="h-full w-full object-cover"
                  />
                </div>
                <label
                  title="Update avatar"
                  className="absolute bottom-1 right-0 cursor-pointer rounded-full border border-emerald-400/40 bg-[#0d3b2e] p-1.5 text-emerald-100 shadow transition-colors hover:bg-[#11503d]"
                >
                  {isUploadingImage ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Camera className="h-3 w-3" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    aria-label="Update avatar"
                    disabled={isUploadingImage}
                    onChange={handleImageUpload}
                  />
                </label>
              </div>
              <div className="min-w-0 pt-3">
                <h2 className="truncate text-base font-extrabold tracking-tight text-foreground sm:text-lg">
                  {personalInfo.username || "Investor"}
                </h2>
                <p className="truncate text-[11px] text-muted-foreground">
                  {personalInfo.email || "Investor Account"}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ─── Account Status ─── */}
        {isLoading ? (
          <AccountStatusSkeleton />
        ) : (
          <section className={CARD}>
            <h3 className={`${CARD_TITLE} mb-3`}>
              <Shield className={`h-3.5 w-3.5 ${ACCENT}`} /> Account Status
            </h3>
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border dark:border-white/[0.08] dark:bg-white/[0.08] md:grid-cols-4">
              {statusCells.map((cell) => (
                <div key={cell.label} className="min-w-0 bg-card px-3 py-2.5 dark:bg-[#0b0d0c]">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{cell.label}</p>
                  <p className="mt-1 text-xs font-bold text-foreground">{cell.value}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 items-start gap-3 sm:gap-4 lg:grid-cols-5">
          {/* Left: details and money */}
          <div className="min-w-0 space-y-3 sm:space-y-4 lg:col-span-3">
            {isLoading ? (
              <PersonalInfoSkeleton />
            ) : (
              <form onSubmit={handleProfileUpdate} className={CARD}>
                <h3 className={`${CARD_TITLE} mb-4`}>
                  <User className={`h-3.5 w-3.5 ${ACCENT}`} /> Personal Information
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {fields.map((field) => (
                    <div key={field.name} className={`space-y-1 ${field.span}`}>
                      <label htmlFor={field.name} className={LABEL}>{field.label}</label>
                      <div className="relative">
                        <field.icon className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        <input
                          id={field.name}
                          name={field.name}
                          type={field.type}
                          value={personalInfo[field.name]}
                          onChange={handleInputChange}
                          readOnly={field.name === "email"}
                          className={`${INPUT} pl-9 pr-3 ${field.name === "email" ? "cursor-not-allowed opacity-70" : ""}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex justify-end">
                  <button type="submit" disabled={isUpdating} className={PRIMARY_BTN}>
                    {isUpdating ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Updating...
                      </>
                    ) : (
                      "Update Profile"
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Appearance takes the slot previously used by Payout Settings */}
            <section className={CARD}>
              <h3 className={`${CARD_TITLE} mb-3`}>
                <Palette className={`h-3.5 w-3.5 ${ACCENT}`} /> Appearance
              </h3>
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  {mounted && darkMode ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 text-yellow-500" />}
                  Dark Mode
                </p>
                <Toggle label="Dark Mode" on={mounted && darkMode} onClick={toggleTheme} disabled={!mounted} />
              </div>
            </section>
          </div>

          {/* Right: security and preferences */}
          <div className="min-w-0 space-y-3 sm:space-y-4 lg:col-span-2">
            <section className={CARD}>
              <h3 className={`${CARD_TITLE} mb-4`}>
                <Lock className={`h-3.5 w-3.5 ${ACCENT}`} /> Security
              </h3>
              <form onSubmit={handlePasswordUpdate} className="space-y-3">
                {passwordFields.map((field) => (
                  <div key={field.label} className="space-y-1">
                    <label className={LABEL}>{field.label}</label>
                    <div className="relative">
                      <input
                        type={field.show ? "text" : "password"}
                        value={field.value}
                        onChange={(e) => field.set(e.target.value)}
                        placeholder={field.hint}
                        aria-label={field.label}
                        className={`${INPUT} pl-3 pr-9`}
                      />
                      <button type="button" onClick={() => field.toggle(!field.show)} aria-label={`Show ${field.label}`} className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground">
                        {field.show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                ))}
                <div className="flex justify-end pt-1">
                  <button type="submit" disabled={isUpdatingPassword} className={PRIMARY_BTN}>
                    {isUpdatingPassword ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Updating...
                      </>
                    ) : (
                      "Update Password"
                    )}
                  </button>
                </div>
              </form>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4 dark:border-white/[0.07]">
                <div>
                  <p className="text-xs font-semibold text-foreground">Two-Factor Authentication</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">Extra check for sign-ins and withdrawals</p>
                </div>
                <Toggle
                  label="Two-Factor Authentication"
                  on={twoFactorEnabled}
                  onClick={() => {
                    const next = !twoFactorEnabled;
                    setTwoFactorEnabled(next);
                    toast.info(next ? "2FA preference enabled" : "2FA preference disabled");
                  }}
                />
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}