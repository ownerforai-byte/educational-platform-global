"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  Bell,
  Bookmark,
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  Download,
  FileText,
  HelpCircle,
  Info,
  Languages,
  Landmark,
  MessageSquare,
  Palette,
  School,
  Scale,
  Search,
  Share2,
  Smartphone,
  Star,
  Sun,
  Target,
  Trash2,
  Type,
  User,
  Users,
  Volume2,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { DAILY_MINUTES_OPTIONS, type StudyPreferences } from "@/lib/study-goals";
import { useStudyGoals } from "./use-study-goals";
import { GuestGoalsPrompt } from "./guest-goals-prompt";
import { toast } from "sonner";
import { DEPLOY_VERSION } from "@/lib/deploy-version";
import { useSession } from "@/features/auth/hooks/use-session";
import { Footer } from "@/components/layout/footer";
import { formatNotesBytes, notesRepository, type NotesCacheStats } from "@/lib/notes-repository";

/**
 * /settings — grouped like the reference Settings list: each group is a card
 * with a coloured icon-chip header and its options are rows (icon chip +
 * label + subtitle + control). Everything here saves on this device only, so
 * the owner asked for "many things inside it" without a server round-trip.
 */

type IconType = typeof Sun;

function GroupCard({
  icon: Icon,
  tint,
  label,
  children,
}: {
  icon: IconType;
  tint: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border/60 bg-card/60">
      <div className="flex items-center gap-2.5 px-2.5 py-2">
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tint}`}>
          <Icon className="h-4 w-4" />
        </span>
        <span className="text-[12px] font-bold text-foreground">{label}</span>
      </div>
      <div className="space-y-0.5 px-1.5 pb-1.5">{children}</div>
    </section>
  );
}

function Row({
  icon: Icon,
  tint,
  label,
  subtitle,
  children,
}: {
  icon: IconType;
  tint: string;
  label: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl px-2 py-2">
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tint}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[11px] font-medium text-foreground">{label}</p>
        {subtitle && <p className="truncate text-[10px] text-muted-foreground">{subtitle}</p>}
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  );
}

function RowLink({
  icon: Icon,
  tint,
  label,
  subtitle,
  href,
}: {
  icon: IconType;
  tint: string;
  label: string;
  subtitle?: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 rounded-xl px-2 py-2 text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
    >
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tint}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[11px] font-medium">{label}</p>
        {subtitle && <p className="truncate text-[10px] text-muted-foreground">{subtitle}</p>}
      </div>
      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50" />
    </Link>
  );
}

const SELECT = "h-9 rounded-lg border border-border/80 bg-background px-2 text-xs font-medium";

/** /settings: classified like the Android app with search + Get Sparks banner. */
export function SettingsView() {
  const { goals, save, guest, adoptGuest, dropGuest, dismissGuest } = useStudyGoals();
  const { user } = useSession();
  const [query, setQuery] = useState("");
  const [notesStats, setNotesStats] = useState<NotesCacheStats | null>(null);
  const [clearingNotes, setClearingNotes] = useState(false);

  useEffect(() => {
    let active = true;
    void notesRepository
      .getCacheStats()
      .then((s) => {
        if (active) setNotesStats(s);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleClearCachedNotes = async () => {
    setClearingNotes(true);
    try {
      await notesRepository.clearCachedNotes();
      setNotesStats({ chapterCount: 0, chapterBytes: 0, mediaCount: 0, mediaBytes: 0, totalBytes: 0 });
      toast.success("Cached notes cleared");
    } catch {
      toast.error("Could not clear cached notes");
    } finally {
      setClearingNotes(false);
    }
  };
  const prefs = goals.preferences;
  const setPrefs = (patch: Partial<StudyPreferences>) =>
    save({ ...goals, preferences: { ...prefs, ...patch } });
  const q = query.trim().toLowerCase();
  const showSection = (keywords: string) => q === "" || keywords.toLowerCase().includes(q);

  return (
    <div className="container max-w-3xl py-6 space-y-4">
      <div className="overflow-hidden rounded-2xl bg-[#0B6B8A] px-4 py-4 text-white shadow-sm">
        <h1 className="text-lg font-bold tracking-tight">Settings</h1>
        <p className="text-xs text-white/80">Classified preferences · saved on this device</p>
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-slate-900">
          <Search className="h-4 w-4 shrink-0 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search settings"
            aria-label="Search settings"
            className="w-full bg-transparent text-xs outline-none placeholder:text-slate-500"
          />
        </div>
      </div>

      <GuestGoalsPrompt guest={guest} onTransfer={adoptGuest} onDiscard={dropGuest} onLater={dismissGuest} />

      <div className="space-y-3">
        {showSection("appearance theme text size language") && (
          <GroupCard icon={Palette} tint="bg-violet-500/10 text-violet-600 dark:text-violet-400" label="Appearance">
            <Row icon={Sun} tint="bg-amber-500/10 text-amber-600 dark:text-amber-400" label="Theme">
              <ThemeToggle variant="inline" />
            </Row>
            <Row icon={Type} tint="bg-blue-500/10 text-blue-600 dark:text-blue-400" label="Text size" subtitle="Larger text across the app">
              <Switch checked={prefs.largeText} onCheckedChange={(checked) => setPrefs({ largeText: checked })} />
            </Row>
            <Row icon={Languages} tint="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" label="Language" subtitle="UI, tutor and Ask AI answers">
              <select
                aria-label="Language"
                className={SELECT}
                value={prefs.language}
                onChange={(e) => setPrefs({ language: e.target.value === "ne" ? "ne" : "en" })}
              >
                <option value="en">English</option>
                <option value="ne">नेपाली</option>
              </select>
            </Row>
          </GroupCard>
        )}

        {showSection("notifications reminder streak achievement") && (
          <GroupCard icon={Bell} tint="bg-rose-500/10 text-rose-600 dark:text-rose-400" label="Notifications">
            <Row icon={Bell} tint="bg-amber-500/10 text-amber-600 dark:text-amber-400" label="Daily study reminder">
              <Switch checked={prefs.notifyDailyReminder} onCheckedChange={(checked) => setPrefs({ notifyDailyReminder: checked })} />
            </Row>
            <Row icon={Award} tint="bg-violet-500/10 text-violet-600 dark:text-violet-400" label="Streak & achievement alerts">
              <Switch checked={prefs.notifyStreakAlerts} onCheckedChange={(checked) => setPrefs({ notifyStreakAlerts: checked })} />
            </Row>
          </GroupCard>
        )}

        {showSection("study goals exam date target daily study") && (
          <GroupCard icon={Target} tint="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" label="Study">
            <Row icon={Calendar} tint="bg-sky-500/10 text-sky-600 dark:text-sky-400" label="Exam date">
              <Input
                aria-label="Exam date"
                type="date"
                className="h-9 w-40 text-xs"
                value={goals.examDate ?? ""}
                onChange={(e) => save({ ...goals, examDate: e.target.value || null })}
              />
            </Row>
            <Row icon={Target} tint="bg-rose-500/10 text-rose-600 dark:text-rose-400" label="Target %">
              <Input
                aria-label="Target percent"
                type="number"
                min={0}
                max={100}
                className="h-9 w-24 text-xs"
                value={goals.targetPercent ?? ""}
                onChange={(e) =>
                  save({ ...goals, targetPercent: e.target.value === "" ? null : Number(e.target.value) })
                }
              />
            </Row>
            <Row icon={Clock} tint="bg-teal-500/10 text-teal-600 dark:text-teal-400" label="Daily study goal">
              <select
                aria-label="Daily study time"
                className={SELECT}
                value={goals.dailyMinutes}
                onChange={(e) => save({ ...goals, dailyMinutes: Number(e.target.value) })}
              >
                {DAILY_MINUTES_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m} minutes
                  </option>
                ))}
              </select>
            </Row>
          </GroupCard>
        )}

        {showSection("sound haptics reduce motion animations") && (
          <GroupCard icon={Volume2} tint="bg-violet-500/10 text-violet-600 dark:text-violet-400" label="Sound & Haptics">
            <Row icon={Sun} tint="bg-blue-500/10 text-blue-600 dark:text-blue-400" label="Reduce motion" subtitle="Calmer transitions and animations">
              <Switch checked={prefs.reduceMotion} onCheckedChange={(checked) => setPrefs({ reduceMotion: checked })} />
            </Row>
          </GroupCard>
        )}

        {showSection("storage data downloads cache notes offline") && (
          <GroupCard icon={Smartphone} tint="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" label="Storage & Data">
            <RowLink icon={Download} tint="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" label="Downloads" subtitle="Offline chapters saved on device" href="/downloads" />
            <Row
              icon={Trash2}
              tint="bg-rose-500/10 text-rose-600 dark:text-rose-400"
              label="Clear cached notes"
              subtitle={
                notesStats
                  ? `${notesStats.chapterCount} chapter${notesStats.chapterCount === 1 ? "" : "s"} · ${formatNotesBytes(notesStats.totalBytes)} cached`
                  : "Remove offline study chapters and diagrams"
              }
            >
              <button
                type="button"
                disabled={clearingNotes}
                onClick={() => void handleClearCachedNotes()}
                className="rounded-md px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-500/10 disabled:opacity-50"
              >
                {clearingNotes ? "Clearing…" : "Clear"}
              </button>
            </Row>
            <Row icon={Info} tint="bg-amber-500/10 text-amber-600 dark:text-amber-400" label="Browser Cache" subtitle="Clear temporary study cache">
              <button
                type="button"
                onClick={() => {
                  try {
                    sessionStorage.clear();
                  } catch {}
                  toast.success("Temporary cache cleared");
                }}
                className="rounded-md px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-500/10"
              >
                Clear
              </button>
            </Row>
          </GroupCard>
        )}

        {showSection("account profile") && (
          <GroupCard icon={User} tint="bg-sky-500/10 text-sky-600 dark:text-sky-400" label="Account">
            <RowLink icon={User} tint="bg-violet-500/10 text-violet-600 dark:text-violet-400" label="My profile" subtitle="Identity, @username, bio and saved work" href="/profile" />
          </GroupCard>
        )}

        {showSection("tools notes bookmarks feedback support help sparks") && (
          <>
            <GroupCard icon={Bookmark} tint="bg-teal-500/10 text-teal-600 dark:text-teal-400" label="Tools">
              <RowLink icon={HelpCircle} tint="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" label="Support" subtitle="Get help, contact us and track tickets" href="/help" />
            </GroupCard>

            <Link
              href="/credits"
              className="flex items-center gap-3 rounded-2xl bg-[#0B6B8A] px-4 py-3 text-white shadow-sm transition hover:opacity-95"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20">
                <Star className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold">Get Sparks</p>
                <p className="text-[11px] text-white/85">Watch a short ad → +1 spark</p>
              </div>
              <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold">+1 spark</span>
            </Link>
          </>
        )}

        {showSection("institutions schools teachers") && (
          <GroupCard icon={Building2} tint="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" label="For institutions">
            <Row icon={School} tint="bg-sky-500/10 text-sky-600 dark:text-sky-400" label="For Schools" subtitle="Enterprise · Email: ravikisan1814@gmail.com">
              <span className="rounded-md bg-muted px-1.5 py-0.5 text-[8.5px] font-bold text-muted-foreground">Confidential</span>
            </Row>
            <Row icon={Users} tint="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" label="For Teachers" subtitle="Enterprise · Email: ravikisan1814@gmail.com">
              <span className="rounded-md bg-muted px-1.5 py-0.5 text-[8.5px] font-bold text-muted-foreground">Confidential</span>
            </Row>
          </GroupCard>
        )}

        {showSection("legal privacy terms official sources") && (
          <GroupCard icon={Scale} tint="bg-amber-500/10 text-amber-600 dark:text-amber-400" label="Legal">
            <RowLink icon={Scale} tint="bg-sky-500/10 text-sky-600 dark:text-sky-400" label="Privacy Policy" subtitle="How we handle your data" href="/legal/privacy" />
            <RowLink icon={FileText} tint="bg-violet-500/10 text-violet-600 dark:text-violet-400" label="Terms of Service" subtitle="Rules for using Verner" href="/legal/terms" />
            <RowLink
              icon={Landmark}
              tint="bg-rose-500/10 text-rose-600 dark:text-rose-400"
              label="Official sources"
              subtitle="NEB, CDC, MoEST · not affiliated"
              href="/official-sources"
            />
          </GroupCard>
        )}

        {showSection("danger zone delete account") && (
          <GroupCard icon={AlertTriangle} tint="bg-rose-500/10 text-rose-600 dark:text-rose-400" label="DANGER ZONE">
            <RowLink icon={Trash2} tint="bg-rose-500/10 text-rose-600 dark:text-rose-400" label="Delete Account" subtitle="Permanently delete your account and all data" href="/legal/delete-account" />
          </GroupCard>
        )}

        {showSection("about version rate share") && (
          <GroupCard icon={Info} tint="bg-violet-500/10 text-violet-600 dark:text-violet-400" label="About">
            <Row icon={Info} tint="bg-sky-500/10 text-sky-600 dark:text-sky-400" label="App Version" subtitle="Current build">
              <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">v{DEPLOY_VERSION}</span>
            </Row>
            <Row icon={Star} tint="bg-amber-500/10 text-amber-600 dark:text-amber-400" label="Rate the App" subtitle="Love Verner? Leave a review!">
              <button type="button" onClick={() => toast.success("Thanks for rating Verner!")} className="rounded-md bg-primary px-2.5 py-1 text-[10px] font-semibold text-primary-foreground transition hover:opacity-90">
                Rate
              </button>
            </Row>
            <Row icon={Share2} tint="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" label="Share the App" subtitle="Invite friends to join Verner">
              <button
                type="button"
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: "Verner", url: window.location.origin }).catch(() => {});
                  } else {
                    navigator.clipboard?.writeText(window.location.origin);
                    toast.success("Link copied to clipboard");
                  }
                }}
                className="rounded-md bg-emerald-500/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300"
              >
                Share
              </button>
            </Row>
          </GroupCard>
        )}
      </div>

      <Footer user={user} />
    </div>
  );
}
