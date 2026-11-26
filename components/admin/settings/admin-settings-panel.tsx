
"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Activity,
  Bell,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  FileText,
  Globe,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Map,
  Save,
  Settings,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

type SettingsData = {
  notification_preferences: {
    new_reports: boolean;
    critical_reports: boolean;
    status_changes: boolean;
    resolved_reports: boolean;
  };
  report_preferences: {
    require_rejection_reason: boolean;
    require_resolution_note: boolean;
  };
  map_preferences: {
    default_zoom: number;
    show_markers: boolean;
    show_status_legend: boolean;
  };
};

const DEFAULT_SETTINGS: SettingsData = {
  notification_preferences: {
    new_reports: true,
    critical_reports: true,
    status_changes: true,
    resolved_reports: false,
  },
  report_preferences: {
    require_rejection_reason: true,
    require_resolution_note: true,
  },
  map_preferences: {
    default_zoom: 12,
    show_markers: true,
    show_status_legend: true,
  },
};

const sections = [
  { id: "account", label: "Administrator account", icon: UserRound },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "reports", label: "Report management", icon: FileText },
  { id: "map", label: "Map preferences", icon: Map },
  { id: "system", label: "System information", icon: Activity },
];

function Toggle({
  checked,
  onChange,
  disabled = false,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative flex h-[26px] w-[48px] shrink-0 items-center rounded-full p-1 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D6A817]/20 disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "justify-end bg-[#D6A817]" : "justify-start bg-[#DADAD5]"
      }`}
    >
      <span className="h-[18px] w-[18px] rounded-full bg-white shadow-sm transition-transform duration-200" />
    </button>
  );
}

function SettingRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#EEEEEA] py-4 last:border-0">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-[#25251F]">{title}</p>
        <p className="mt-1 text-[11px] leading-5 text-[#85857D]">
          {description}
        </p>
      </div>

      <Toggle
        checked={checked}
        onChange={onChange}
        label={title}
      />
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <p className="text-[9px] font-bold tracking-[1.8px] text-[#99730C]">
        {eyebrow}
      </p>

      <h2 className="mt-2 text-xl font-extrabold tracking-tight text-[#171717]">
        {title}
      </h2>

      <p className="mt-2 text-xs leading-6 text-[#85857D]">
        {description}
      </p>
    </div>
  );
}

export default function AdminSettingsPanel({
  email,
  initialName,
}: {
  email: string;
  initialName: string;
}) {
  const supabase = createClient();

  const [activeSection, setActiveSection] = useState("account");
  const [settings, setSettings] = useState<SettingsData>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState(initialName);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const response = await fetch("/api/admin/settings", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to load settings.");
        }

        if (active && result.settings) {
          setSettings({
            notification_preferences: {
              ...DEFAULT_SETTINGS.notification_preferences,
              ...result.settings.notification_preferences,
            },
            report_preferences: {
              ...DEFAULT_SETTINGS.report_preferences,
              ...result.settings.report_preferences,
            },
            map_preferences: {
              ...DEFAULT_SETTINGS.map_preferences,
              ...result.settings.map_preferences,
            },
          });
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Unable to load settings."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSettings();

    return () => {
      active = false;
    };
  }, []);

  function updateNotification(
    key: keyof SettingsData["notification_preferences"],
    value: boolean
  ) {
    setSettings((current) => ({
      ...current,
      notification_preferences: {
        ...current.notification_preferences,
        [key]: value,
      },
    }));
  }

  function updateReport(
    key: keyof SettingsData["report_preferences"],
    value: boolean
  ) {
    setSettings((current) => ({
      ...current,
      report_preferences: {
        ...current.report_preferences,
        [key]: value,
      },
    }));
  }

  function updateMap(
    key: keyof SettingsData["map_preferences"],
    value: boolean | number
  ) {
    setSettings((current) => ({
      ...current,
      map_preferences: {
        ...current.map_preferences,
        [key]: value,
      },
    }));
  }

  async function saveSettings() {
    if (saving) return;

    setSaving(true);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to save settings.");
      }

      toast.success("Settings saved successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to save settings."
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    const cleanName = fullName.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      toast.error("Name must be between 2 and 100 characters.");
      return;
    }

    setSaving(true);

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const { error } = await supabase
        .from("profiles")
        .update({ full_name: cleanName })
        .eq("id", userData.user.id);

      if (error) throw error;

      toast.success("Administrator profile updated.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    if (password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Your passwords do not match.");
      return;
    }

    setSaving(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setPassword("");
      setConfirmPassword("");
      toast.success("Password changed successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to change password."
      );
    } finally {
      setSaving(false);
    }
  }

  const active = sections.find(
    (section) => section.id === activeSection
  );

  return (
    <div className="space-y-6">
      <section>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#D6A817]" />
          <p className="text-[10px] font-bold tracking-[2px] text-[#92700D]">
            FIXMAP ADMINISTRATION
          </p>
        </div>

        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
          Settings.
        </h1>

        <p className="mt-2 max-w-xl text-sm leading-6 text-[#85857D]">
          Manage your administrator account, platform preferences,
          and administrative configurations.
        </p>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-[#EAEAE3] bg-white p-3">
          <p className="px-3 pb-3 pt-2 text-[9px] font-bold tracking-[1.5px] text-[#A0A098]">
            SETTINGS MENU
          </p>

          <nav className="grid grid-cols-2 gap-1 lg:grid-cols-1">
            {sections.map((section) => {
              const Icon = section.icon;
              const selected = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  aria-current={selected ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-xl px-3 py-3 text-left text-[11px] font-semibold transition ${
                    selected
                      ? "bg-[#FFF4D2] text-[#8E6C0D]"
                      : "text-[#77776F] hover:bg-[#F6F6F2] hover:text-[#171717]"
                  }`}
                >
                  <Icon size={16} className="shrink-0" />
                  <span className="min-w-0 flex-1">{section.label}</span>
                  {selected && <ChevronRight size={14} />}
                </button>
              );
            })}
          </nav>

          <div className="mt-5 rounded-xl bg-[#F8F8F5] p-3">
            <div className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-[#99730C]" />
              <p className="text-[11px] font-bold text-[#171717]">
                Administrator access
              </p>
            </div>

            <p className="mt-2 break-all text-[10px] leading-5 text-[#85857D]">
              {email}
            </p>
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          {active && (
            <div className="flex flex-wrap items-center gap-2 text-[10px] text-[#85857D]">
              <Settings size={13} />
              Settings
              <ChevronRight size={12} />
              <span className="font-bold text-[#99730C]">
                {active.label}
              </span>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[400px] items-center justify-center rounded-2xl border border-[#EAEAE3] bg-white">
              <LoaderCircle
                size={24}
                className="animate-spin text-[#D6A817]"
              />
            </div>
          ) : (
            <>
              {activeSection === "account" && (
                <>
                  <section className="rounded-2xl border border-[#EAEAE3] bg-white p-5 sm:p-7">
                    <SectionHeading
                      eyebrow="PERSONAL INFORMATION"
                      title="Administrator account"
                      description="Manage your administrator profile information."
                    />

                    <form onSubmit={saveProfile} className="space-y-5">
                      <div>
                        <label
                          htmlFor="admin-full-name"
                          className="mb-2 block text-[11px] font-bold text-[#34342F]"
                        >
                          Full name
                        </label>

                        <input
                          id="admin-full-name"
                          value={fullName}
                          onChange={(event) =>
                            setFullName(event.target.value)
                          }
                          required
                          maxLength={100}
                          className="h-12 w-full rounded-xl border border-[#E6E6DF] bg-[#FAFAF8] px-4 text-sm text-[#171717] outline-none focus:border-[#D6A817] focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-[11px] font-bold text-[#34342F]">
                          Administrator email
                        </label>

                        <div className="flex min-h-12 flex-wrap items-center gap-3 rounded-xl border border-[#E6E6DF] bg-[#F5F5F1] px-4 py-2">
                          <Mail size={16} className="shrink-0 text-[#999990]" />

                          <span className="min-w-0 flex-1 break-all text-xs text-[#77776F]">
                            {email}
                          </span>

                          <span className="shrink-0 rounded-md bg-[#E9F6ED] px-2 py-1 text-[9px] font-bold text-[#287A47]">
                            Verified account
                          </span>
                        </div>

                        <p className="mt-2 text-[10px] text-[#85857D]">
                          Email changes are managed through Supabase
                          authentication.
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={saving}
                        className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 text-xs font-bold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {saving ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <Save size={15} />
                        )}
                        Save profile
                      </button>
                    </form>
                  </section>

                  <section className="rounded-2xl border border-[#EAEAE3] bg-white p-5 sm:p-7">
                    <SectionHeading
                      eyebrow="ACCOUNT SECURITY"
                      title="Change password"
                      description="Choose a strong password to protect your administrator account."
                    />

                    <form onSubmit={changePassword} className="space-y-4">
                      <div>
                        <label
                          htmlFor="admin-new-password"
                          className="mb-2 block text-[11px] font-bold text-[#34342F]"
                        >
                          New password
                        </label>

                        <div className="relative">
                          <LockKeyhole
                            size={16}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999990]"
                          />

                          <input
                            id="admin-new-password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(event) =>
                              setPassword(event.target.value)
                            }
                            minLength={8}
                            required
                            autoComplete="new-password"
                            placeholder="At least 8 characters"
                            className="h-12 w-full rounded-xl border border-[#E6E6DF] bg-[#FAFAF8] pl-11 pr-12 text-sm text-[#171717] outline-none focus:border-[#D6A817]"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowPassword((current) => !current)
                            }
                            aria-label={
                              showPassword
                                ? "Hide password"
                                : "Show password"
                            }
                            aria-pressed={showPassword}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#999990] hover:text-[#171717]"
                          >
                            {showPassword ? (
                              <EyeOff size={17} />
                            ) : (
                              <Eye size={17} />
                            )}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="admin-confirm-password"
                          className="mb-2 block text-[11px] font-bold text-[#34342F]"
                        >
                          Confirm new password
                        </label>

                        <input
                          id="admin-confirm-password"
                          type="password"
                          value={confirmPassword}
                          onChange={(event) =>
                            setConfirmPassword(event.target.value)
                          }
                          required
                          autoComplete="new-password"
                          placeholder="Re-enter your password"
                          className="h-12 w-full rounded-xl border border-[#E6E6DF] bg-[#FAFAF8] px-4 text-sm text-[#171717] outline-none focus:border-[#D6A817]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={saving}
                        className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 text-xs font-bold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <LockKeyhole size={15} />
                        Update password
                      </button>
                    </form>
                  </section>
                </>
              )}

              {activeSection === "notifications" && (
                <section className="rounded-2xl border border-[#EAEAE3] bg-white p-5 sm:p-7">
                  <SectionHeading
                    eyebrow="NOTIFICATION PREFERENCES"
                    title="Notifications"
                    description="Choose which report events you want to receive notifications about."
                  />

                  <SettingRow
                    title="New report submissions"
                    description="Receive notifications when residents submit new reports."
                    checked={settings.notification_preferences.new_reports}
                    onChange={(value) =>
                      updateNotification("new_reports", value)
                    }
                  />

                  <SettingRow
                    title="Critical infrastructure concerns"
                    description="Prioritize notifications for critical-severity reports."
                    checked={settings.notification_preferences.critical_reports}
                    onChange={(value) =>
                      updateNotification("critical_reports", value)
                    }
                  />

                  <SettingRow
                    title="Report status changes"
                    description="Receive notifications when report statuses are updated."
                    checked={settings.notification_preferences.status_changes}
                    onChange={(value) =>
                      updateNotification("status_changes", value)
                    }
                  />

                  <SettingRow
                    title="Resolved reports"
                    description="Receive notifications when infrastructure concerns are resolved."
                    checked={settings.notification_preferences.resolved_reports}
                    onChange={(value) =>
                      updateNotification("resolved_reports", value)
                    }
                  />

                  <button
                    type="button"
                    onClick={saveSettings}
                    disabled={saving}
                    className="mt-6 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 text-xs font-bold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                      <Save size={15} />
                    )}
                    Save preferences
                  </button>
                </section>
              )}

              {activeSection === "reports" && (
                <section className="rounded-2xl border border-[#EAEAE3] bg-white p-5 sm:p-7">
                  <SectionHeading
                    eyebrow="REPORT WORKFLOW"
                    title="Report management"
                    description="Configure administrative requirements when processing community reports."
                  />

                  <SettingRow
                    title="Require rejection reasons"
                    description="Require administrators to provide a reason when rejecting a report."
                    checked={settings.report_preferences.require_rejection_reason}
                    onChange={(value) =>
                      updateReport("require_rejection_reason", value)
                    }
                  />

                  <SettingRow
                    title="Require resolution notes"
                    description="Require an explanation when marking a report as resolved."
                    checked={settings.report_preferences.require_resolution_note}
                    onChange={(value) =>
                      updateReport("require_resolution_note", value)
                    }
                  />

                  <button
                    type="button"
                    onClick={saveSettings}
                    disabled={saving}
                    className="mt-6 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 text-xs font-bold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                      <Save size={15} />
                    )}
                    Save preferences
                  </button>

                  <p className="mt-4 rounded-xl bg-[#FFF9E9] p-3 text-[10px] leading-5 text-[#92700D]">
                    These preferences are stored here. Your report status
                    update API must also enforce the rejection and resolution
                    requirements before they affect report processing.
                  </p>
                </section>
              )}

              {activeSection === "map" && (
                <section className="rounded-2xl border border-[#EAEAE3] bg-white p-5 sm:p-7">
                  <SectionHeading
                    eyebrow="MAP CONFIGURATION"
                    title="Map preferences"
                    description="Configure the preferred initial map experience for administrators."
                  />

                  <div className="border-b border-[#EEEEEA] py-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold text-[#25251F]">
                          Default map zoom
                        </p>
                        <p className="mt-1 text-[11px] text-[#85857D]">
                          Choose the initial zoom level.
                        </p>
                      </div>

                      <span className="rounded-lg bg-[#FFF4D2] px-3 py-2 text-sm font-extrabold text-[#99730C]">
                        {settings.map_preferences.default_zoom}
                      </span>
                    </div>

                    <input
                      type="range"
                      min={5}
                      max={18}
                      value={settings.map_preferences.default_zoom}
                      onChange={(event) =>
                        updateMap(
                          "default_zoom",
                          Number(event.target.value)
                        )
                      }
                      className="mt-5 w-full accent-[#D6A817]"
                    />

                    <div className="mt-2 flex justify-between text-[9px] text-[#999990]">
                      <span>Wide area</span>
                      <span>Close view</span>
                    </div>
                  </div>

                  <SettingRow
                    title="Display report markers"
                    description="Show report locations on the community map."
                    checked={settings.map_preferences.show_markers}
                    onChange={(value) =>
                      updateMap("show_markers", value)
                    }
                  />

                  <SettingRow
                    title="Show status legend"
                    description="Display the report status color guide."
                    checked={settings.map_preferences.show_status_legend}
                    onChange={(value) =>
                      updateMap("show_status_legend", value)
                    }
                  />

                  <button
                    type="button"
                    onClick={saveSettings}
                    disabled={saving}
                    className="mt-6 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 text-xs font-bold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                      <Save size={15} />
                    )}
                    Save preferences
                  </button>
                </section>
              )}

              {activeSection === "system" && (
                <section className="rounded-2xl border border-[#EAEAE3] bg-white p-5 sm:p-7">
                  <SectionHeading
                    eyebrow="PLATFORM INFORMATION"
                    title="System information"
                    description="Review the current FixMap platform configuration."
                  />

                  <div className="space-y-4">
                    {[
                      {
                        label: "Application",
                        value: "FixMap",
                        icon: Globe,
                      },
                      {
                        label: "Platform",
                        value: "Next.js",
                        icon: Activity,
                      },
                      {
                        label: "Database and authentication",
                        value: "Supabase",
                        icon: ShieldCheck,
                      },
                      {
                        label: "Administrator access",
                        value: "Role-based authorization",
                        icon: LockKeyhole,
                      },
                      {
                        label: "Map provider",
                        value: "OpenStreetMap / Leaflet",
                        icon: Map,
                      },
                      {
                        label: "Account",
                        value: email,
                        icon: UserRound,
                      },
                    ].map((item) => {
                      const Icon = item.icon;

                      return (
                        <div
                          key={item.label}
                          className="flex items-center gap-3 border-b border-[#EEEEEA] pb-4 last:border-0"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF4D2] text-[#99730C]">
                            <Icon size={17} />
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] text-[#85857D]">
                              {item.label}
                            </p>

                            <p className="mt-1 break-words text-xs font-bold text-[#171717]">
                              {item.value}
                            </p>
                          </div>

                          <CheckCircle2
                            size={16}
                            className="shrink-0 text-[#26945C]"
                          />
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-5 rounded-xl bg-[#F8F8F5] p-4">
                    <p className="text-xs font-bold text-[#171717]">
                      Security reminder
                    </p>

                    <p className="mt-2 text-[11px] leading-5 text-[#85857D]">
                      Keep administrator credentials private. Only
                      authorized administrator accounts should have
                      access to management features.
                    </p>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
