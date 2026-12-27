"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Check,
  Crown,
  Shield,
  Sparkles,
  Zap,
  ArrowLeft,
  ArrowRight,
  Terminal,
} from "lucide-react";
import { Apifetch } from "@/lib/apifetch";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { userAuthContext } from "@/context/authContext";
import { useContext } from "react";

const perks = [
  {
    icon: BadgeCheck,
    title: "Verified Pro Badge",
    description:
      "Stand out in every lobby, squad, and chat thread with an exclusive Pro badge next to your gamertag.",
  },
  {
    icon: Zap,
    title: "Priority Signal Routing",
    description:
      "Faster message delivery, priority room access, and zero throttling during peak hours.",
  },
  {
    icon: Shield,
    title: "Enhanced Privacy Vault",
    description:
      "Unlock advanced stealth controls, custom status indicators, and extended session security.",
  },
  {
    icon: Sparkles,
    title: "Custom Profile Flair",
    description:
      "Personalize your operator card with Pro-only accents, frames, and highlight styles.",
  },
];

const freeFeatures = [
  "Standard gamertag & profile",
  "Access to public & squad chats",
  "Core end-to-end messaging",
  "Standard file & media sharing",
];

const proFeatures = [
  "Exclusive Pro Badge on profile & chat",
  "Extended message & media history",
  "Early access to new features",
];

export default function NonPremiumPage() {
  const [isLoading, setisLoading] = useState(false);
  const router = useRouter();
  const { user, setUser } = useContext(userAuthContext);

  async function startPayment() {
    try {
      setisLoading(true);

      const response = await Apifetch(`api/payment/create-order`, {
        method: "POST",
      });

      setisLoading(true);

      const data = await response.json();

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.order.currency,
        order_id: data.orderId,
        handler: async (resp) => {
          try {
            const response = await Apifetch(`api/payment/verify`, {
              method: "POST",
              body: JSON.stringify({
                order_id: resp.razorpay_order_id,
                payment_id: resp.razorpay_payment_id,
                signature: resp.razorpay_signature,
              }),
            });

            if (response.ok) {
              setUser((prev) => ({ ...prev, isPremium: true }));
              console.log(user,"Userrr");
            }
          } catch (err) {
            console.log(err, "Error in start Payment");
            setisLoading(false);
          }
        },
      };

      const rzp = new window.Razorpay(options);

      rzp.open();
    } catch (err) {
      console.log(err);
    } finally {
      setisLoading(false);
    }
  }

  function loadsript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;

      script.onload = () => {
        resolve(true);
      };

      script.onerror = () => {
        reject(false);
      };

      document.body.appendChild(script);
    });
  }

  useEffect(() => {
    loadsript("https://checkout.razorpay.com/v1/checkout.js");
  }, []);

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

          <div className="flex items-center gap-2 border border-border px-3 py-1.5">
            <Terminal size={12} className="text-muted-foreground" />
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Pro Membership
            </span>
          </div>
        </div>

        {/* Hero */}
        <section className="mt-10 grid grid-cols-1 gap-8 border border-border bg-card p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 border border-border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              <Crown size={12} className="text-foreground" />
              Upgrade Protocol
            </div>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Unlock your{" "}
              <span className="underline decoration-border underline-offset-4">
                Pro Badge
              </span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Elevate your presence across every channel. Pro members receive a
              verified Pro badge next to their name, priority routing, and
              exclusive customization perks.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={startPayment}
                type="button"
                disabled={isLoading ? true : false}
                className={`inline-flex h-11 items-center justify-center gap-2 ${isLoading ? "bg-gray-400" : "bg-foreground"}   px-6 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-background transition-colors hover:bg-foreground/90`}
              >
                Get Pro Access
                <ArrowRight size={14} />
              </button>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Instant badge activation
              </span>
            </div>
          </div>

          {/* Badge Preview Card */}
          <div className="lg:col-span-5">
            <div className="border border-border bg-background p-5">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  Badge Preview
                </span>
                <span className="h-2 w-2 rounded-full bg-foreground" />
              </div>

              <div className="mt-5 flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-border bg-card font-mono text-sm font-semibold">
                  OP
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold">
                      Operator_01
                    </span>
                    <span className="inline-flex items-center gap-1 border border-foreground bg-foreground px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-background">
                      <BadgeCheck size={11} />
                      PRO
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    Verified Pro Member
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-border pt-4">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  &ldquo;Ready for the next match. Squad up in channel
                  #04.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Perks Grid */}
        <section className="mt-10">
          <div className="mb-4 flex items-center gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Pro Capabilities
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {perks.map((perk) => {
              const Icon = perk.icon;
              return (
                <div
                  key={perk.title}
                  className="border border-border bg-card p-5 transition-colors hover:border-foreground/50"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center border border-border bg-background">
                      <Icon size={15} />
                    </div>
                    <h2 className="text-sm font-semibold">{perk.title}</h2>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                    {perk.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Plan Comparison */}
        <section className="mt-10">
          <div className="mb-4 flex items-center gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Membership Tiers
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Standard */}
            <div className="flex flex-col justify-between border border-border bg-card p-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Standard
                  </span>
                  <span className="border border-border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                    Current
                  </span>
                </div>

                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-semibold">$0</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                    / month
                  </span>
                </div>

                <ul className="mt-6 space-y-3">
                  {freeFeatures.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs text-muted-foreground"
                    >
                      <Check size={14} className="mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled
                className="mt-8 flex h-11 w-full cursor-not-allowed items-center justify-center border border-border bg-transparent px-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground opacity-50"
              >
                Active Plan
              </button>
            </div>

            {/* Pro */}
            <div className="flex flex-col justify-between border border-foreground bg-card p-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
                    Pro Operator
                  </span>
                  <span className="inline-flex items-center gap-1 bg-foreground px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-background">
                    <Crown size={10} />
                    Recommended
                  </span>
                </div>

                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-semibold">$0.11</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                    / month
                  </span>
                </div>

                <ul className="mt-6 space-y-3">
                  {proFeatures.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs text-foreground"
                    >
                      <Check size={14} className="mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={startPayment}
                type="button"
                disabled={isLoading ? true : false}
                className="mt-8 flex h-11 w-full items-center justify-center gap-2 bg-foreground px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-background transition-colors hover:bg-foreground/90"
              >
                Upgrade to Pro
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
