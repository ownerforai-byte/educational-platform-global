"use client";

import Link from "next/link";
import { PenLine } from "lucide-react";
import { ACCOUNT_LINKS, PEOPLE_LINKS, STUDY_LINKS } from "@/features/profile/info-catalog";
import { InfoLinkGrid, useInfoMedia } from "@/features/profile/info-workspace";
import { StorageMeter } from "@/features/profile/storage-meter";
import { PROFILE_INFO_FIELDS, profileInfoText } from "@/features/profile/profile-info";
import { useSession } from "@/features/auth/hooks/use-session";

export function InfoOverviewBoard() {
  return (
    <div className="space-y-8">
      <section>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Info</p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-card-foreground">Overview</h2>
        <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
          Your details, study tools, people and account — each listed once on its own page.
        </p>
      </section>
      <InfoLinkGrid
        title="Quick links"
        lede="Open the part of Info you need."
        links={[
          {
            href: "/profile/details",
            title: "Details",
            detail: "Name, bio and public profile fields",
            icon: PenLine,
          },
          ...STUDY_LINKS.slice(0, 3),
          ...PEOPLE_LINKS.slice(0, 2),
          ...ACCOUNT_LINKS.slice(0, 2),
        ]}
      />
    </div>
  );
}

export function InfoDetailsBoard() {
  const { user } = useSession();
  const { media } = useInfoMedia();
  const rows = [
    { label: "Full name", value: media?.fullName || user?.fullName || "—" },
    { label: "Username", value: media?.username ? `@${media.username}` : "—" },
    { label: "Email", value: user?.email || "—" },
    { label: "Location", value: media?.location || "—" },
    { label: "Website", value: media?.website || "—" },
    { label: "Bio", value: media?.bio || "—" },
    ...PROFILE_INFO_FIELDS.map((field) => ({
      label: field.label,
      value: profileInfoText(media?.extras, field.key) || "—",
    })),
  ];

  return (
    <section>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Info</p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-card-foreground">
            Personal information
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Shown on your public page when the profile is visible.
          </p>
        </div>
        <Link
          href="/profile/edit"
          className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-medium text-primary underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ring-offset-background"
        >
          Edit details
        </Link>
      </header>
      <dl className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border shadow-elev-1 md:grid-cols-2">
        {rows.map((row) => (
          // An odd last row spans both columns so the hairline grid never
          // leaves an empty border-coloured cell behind.
          <div
            key={row.label}
            className="bg-card px-4 py-3.5 md:[&:last-child:nth-child(odd)]:col-span-2"
          >
            <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {row.label}
            </dt>
            <dd className="mt-1 break-words text-sm text-card-foreground">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function InfoStudyBoard() {
  return (
    <InfoLinkGrid
      title="Study"
      lede="Curriculum, notes, schedule and the record of what you have finished."
      links={STUDY_LINKS}
    />
  );
}

export function InfoPeopleBoard() {
  return (
    <InfoLinkGrid
      title="People"
      lede="Community, study spaces and other students."
      links={PEOPLE_LINKS}
    />
  );
}

export function InfoAccountBoard() {
  const { storage } = useInfoMedia();
  return (
    <div className="space-y-8">
      {storage ? (
        <StorageMeter storage={storage} />
      ) : (
        <p className="rounded-2xl border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
          Storage quota is not available for this account yet.
        </p>
      )}
      <InfoLinkGrid
        title="Account"
        lede="Profile, settings, wallet and the tools that belong to this sign-in."
        links={ACCOUNT_LINKS}
      />
    </div>
  );
}
