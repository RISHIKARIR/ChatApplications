"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Crown,
  Eye,
  Globe,
  MessageSquare,
  ShieldCheck,
  Terminal,
  Users,
  UserRound,
} from "lucide-react";

const visiblePlaces = [
  {
    icon: UserRound,
    title: "Your profile",
    description: "Pinned beside your name on your profile card and account header.",
  },
  {
    icon: MessageSquare,
    title: "Every chat",
    description: "Shown next to your name in direct messages and group conversations.",
  },
  {
    icon: Users,
    title: "Member lists",
    description: "Visible to everyone browsing group members and conversation lists.",
  },
  {
    icon: Globe,
    title: "Search results",
    description: "Carries over wherever your name appears across the workspace.",
  },
];

const membershipDetails = [
  { label: "Plan", value: "Premium Member" },
  { label: "Status", value: "Active", highlight: true },
  { label: "Badge", value: "Blue Verified" },
  { label: "Visibility", value: "Public to everyone" },
];

function SectionLabel({ children }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        {children}
      </span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

function BlueCheck({ className = "h-4 w-4" }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#2563eb] text-white shadow-[0_0_10px_rgba(37,99,235,0.6)] ${className}`}
      aria-label="Premium badge"
    >
      <Check size={9} strokeWidth={3} />
    </span>
  );
}

function PremiumTag({ compact = false }) {
  return (
    <span className="inline-flex items-center gap-1 border border-[#3b82f6]/60 bg-[#2563eb] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-white shadow-[0_0_12px_rgba(37,99,235,0.35)]">
      <BadgeCheck size={compact ? 10 : 11} />
      {compact ? "Pro" : "Premium"}
    </span>
  );
}

function AvatarWithBadge({ initials = "OP", size = "lg" }) {
  const dimensions = size === "sm" ? "h-9 w-9 text-[11px]" : "h-12 w-12 text-sm";
  const badgeSize = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <div className="relative shrink-0">
      <div
        className={`flex ${dimensions} items-center justify-center border border-[#3b82f6]/50 bg-card font-mono font-semibold`}
      >
        {initials}
      </div>
      <span className="absolute -bottom-1 -right-1 border-2 border-background rounded-full">
        <BlueCheck className={badgeSize} />
      </span>
    </div>
  );
}

export default function PremiumPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-8 sm:py-14">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-border pb-6">
          <Link
            href="/ChatSection"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft size={14} />
            Back to Chat
          </Link>

          <div className="flex items-center gap-2 border border-[#3b82f6]/50 bg-[#2563eb]/10 px-3 py-1.5">
            <BlueCheck className="h-3.5 w-3.5" />
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#93c5fd]">
              Premium Active
            </span>
          </div>
        </div>

        {/* Hero */}
        <section className="mt-10 grid grid-cols-1 gap-8 border border-border bg-card p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 border border-[#3b82f6]/50 bg-[#2563eb]/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#93c5fd]">
              <Crown size={12} />
              Premium Membership
            </div>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Your blue badge is{" "}
              <span className="text-[#60a5fa]">live</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              You&apos;re a premium member. Your blue verified badge is attached
              to your profile and visible to everyone in Pixel Chat — in chats,
              member lists, and wherever your name appears.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex h-11 items-center gap-2.5 border border-[#3b82f6]/50 bg-[#2563eb]/15 px-4">
                <BadgeCheck size={16} className="text-[#60a5fa]" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#bfdbfe]">
                  Verified Premium
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                <Eye size={12} />
                Visible to everyone
              </span>
            </div>
          </div>

          {/* Profile preview */}
          <div className="lg:col-span-5">
            <div className="border border-border bg-background p-5">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  Your Profile
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#93c5fd]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3b82f6]" />
                  Badge On
                </span>
              </div>

              <div className="mt-5 flex items-center gap-3.5">
                <AvatarWithBadge />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-semibold">
                      Operator_01
                    </span>
                    <PremiumTag />
                  </div>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    Verified Premium Member
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  &ldquo;Ready for the next match. Squad up in channel #04.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Badge in the wild */}
        <section className="mt-10">
          <SectionLabel>Where Everyone Sees Your Badge</SectionLabel>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Chat message */}
            <div className="flex flex-col border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                  01 / Chat Message
                </span>
                <Eye size={12} className="text-muted-foreground" />
              </div>
              <div className="flex-1 p-4">
                <div className="border border-border bg-background p-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold">Operator_01</span>
                    <PremiumTag compact />
                    <span className="ml-auto font-mono text-[8px] text-muted-foreground">
                      10:42
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    Joined the squad — let&apos;s run it.
                  </p>
                </div>
              </div>
            </div>

            {/* Member list */}
            <div className="flex flex-col border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                  02 / Member List
                </span>
                <Eye size={12} className="text-muted-foreground" />
              </div>
              <div className="flex-1 p-4">
                <div className="flex items-center gap-3 border border-border bg-background px-3 py-2.5">
                  <AvatarWithBadge initials="OP" size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-medium">
                        Operator_01
                      </span>
                      <BlueCheck className="h-3.5 w-3.5" />
                    </div>
                    <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#93c5fd]">
                      Premium Member
                    </p>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-3 px-3 py-2 opacity-50">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-border bg-secondary font-mono text-[11px]">
                    GS
                  </div>
                  <span className="text-xs text-muted-foreground">Guest_02</span>
                </div>
              </div>
            </div>

            {/* Profile header */}
            <div className="flex flex-col border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                  03 / Public Profile
                </span>
                <Eye size={12} className="text-muted-foreground" />
              </div>
              <div className="flex-1 p-4">
                <div className="border border-border bg-background p-3">
                  <div className="flex items-center gap-3">
                    <AvatarWithBadge initials="OP" size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-semibold">
                          Operator_01
                        </span>
                        <BlueCheck className="h-3.5 w-3.5" />
                      </div>
                      <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                        @operator_01
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-1.5 border-t border-border pt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-[#93c5fd]">
                    <ShieldCheck size={11} />
                    Blue badge shown to all members
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Visibility details */}
        <section className="mt-10">
          <SectionLabel>Public Visibility</SectionLabel>

          <div className="grid grid-cols-1 border border-border bg-card sm:grid-cols-2">
            {visiblePlaces.map((place) => {
              const Icon = place.icon;
              return (
                <div
                  key={place.title}
                  className="flex items-start gap-3 border-b border-border p-5 last:border-b-0 sm:odd:border-r sm:[&:nth-last-child(2)]:border-b-0"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#3b82f6]/40 bg-[#2563eb]/10 text-[#60a5fa]">
                    <Icon size={15} />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold">{place.title}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {place.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            Your badge is public by default — anyone in Pixel Chat can see it.
          </p>
        </section>

        {/* Membership details */}
        <section className="mt-10">
          <SectionLabel>Membership Status</SectionLabel>

          <div className="border border-border bg-card p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {membershipDetails.map((detail) => (
                <div key={detail.label} className="border-l border-border pl-4">
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                    {detail.label}
                  </p>
                  <p
                    className={`mt-2 flex items-center gap-2 text-sm font-semibold ${
                      detail.highlight ? "text-[#60a5fa]" : ""
                    }`}
                  >
                    {detail.highlight && (
                      <span className="h-2 w-2 rounded-full bg-[#3b82f6] shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
                    )}
                    {detail.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                <Terminal size={12} />
                Badge synced across all sessions
              </div>
              <Link
                href="/profile"
                className="inline-flex h-9 items-center gap-2 border border-border px-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:border-[#3b82f6]/60 hover:text-[#93c5fd]"
              >
                View profile
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
