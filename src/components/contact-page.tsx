"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { GridBackdrop, PageTitle, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useStoreSettings } from "@/lib/use-store-settings";

import { ArrowUpRight, CircleCheck, Clock, Mail, Send, ShieldCheck, MessageCircle } from "lucide-react";

type ContactForm = { name: string; whatsapp: string; message: string };

interface FieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
}

export default function ContactPage() {
  const [state, setState] = useState<"idle" | "success" | "error">("idle");
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ContactForm>();
  const { whatsapp: whatsappUrl, whatsappNumber, whatsappEnabled } = useStoreSettings();

  const submit = async (values: ContactForm) => {
    setState("idle");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error();
      setState("success");
      reset();
    } catch {
      setState("error");
    }
  };

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main>
        <PageTitle
          eyebrow="CONTACT SUPPORT"
          title="Here when the match matters."
          copy={
            whatsappEnabled
              ? "Use the official WhatsApp channel for the quickest response, or leave the team a message and we will review it in the support inbox."
              : "Leave the team a message and we will review it in the support inbox. You can also open a support ticket from any of your orders."
          }
        />

        <section className={`mx-auto grid max-w-[1400px] gap-4 px-4 pb-20 sm:px-6 lg:px-10 ${whatsappEnabled ? "lg:grid-cols-[.72fr_1.28fr]" : ""}`}>
          {/* ── Channels ─────────────────────────────────────── */}
          <aside className="space-y-3">
            {whatsappEnabled && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block overflow-hidden border border-[var(--accent)]/25 bg-black/[.045] p-5 transition-colors hover:border-[var(--accent)]/50"
              >
                <span className="absolute -left-px -top-px h-3 w-3 border-l border-t border-[var(--accent)]" />
                <div className="flex items-start justify-between">
                  <MessageCircle className="text-[26px] text-[var(--accent)]" />
                  <ArrowUpRight className="text-[15px] text-[var(--text-faint)] transition-[color,background-color,border-color,opacity,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                </div>
                <p className="mt-4 text-[11px] font-medium text-[var(--accent)]">
                  Fastest response
                </p>
                <h2 className="mt-1.5 font-sans text-[17px] font-semibold leading-tight tracking-[-.01em] text-[var(--text)]">
                  Official WhatsApp Admin
                </h2>
                <p className="mt-1 text-[12px] text-[var(--text-muted)]">+91 {whatsappNumber}</p>
              </a>
            )}

            <div className="bg-black/[.04] backdrop-blur-xl">
              <div className="border-b border-black/[.09] px-4 py-2.5">
                <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                  Service Details
                </span>
              </div>
              {[
                [Clock, "Support hours", "Every day · prompt online responses"],
                [ShieldCheck, "Official channel", "Use only the number shown on this website"],
                [Mail, "Message support", "Leave a request with your purchase question"],
              ].map(([Icon, h, b], i) => {
                const IconComp = Icon as typeof Clock;
                return (
                  <div key={h as string} className={`flex gap-3 px-4 py-3.5 ${i !== 0 ? "border-t border-black/[.09]" : ""}`}>
                    <IconComp className="mt-0.5 shrink-0 text-[13px] text-[var(--accent)]" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[var(--text)]">{h as string}</p>
                      <p className="mt-1 text-[11.5px] leading-5 text-[var(--text-muted)]">{b as string}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* ── Form ─────────────────────────────────────────── */}
          <section className="bg-black/[.04] backdrop-blur-xl">
            <div className="border-b border-black/[.09] px-5 py-4 sm:px-6">
              <div className="wm-eyebrow"><span>
                <span className="text-[var(--text-faint)]">MSG</span>
                Send a message
              </span></div>
              <h2 className="mt-3 font-sans text-[22px] font-semibold leading-[1.08] tracking-[-.034em] text-[var(--text)]">
                What can we help with?
              </h2>
            </div>

            <form onSubmit={handleSubmit(submit)} className="grid gap-4 p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Your name" error={errors.name?.message}>
                  <input {...register("name", { required: "Please enter your name" })} placeholder="Your name" className="form-input" />
                </Field>
                <Field label="WhatsApp number" error={errors.whatsapp?.message}>
                  <input
                    {...register("whatsapp", {
                      required: "Please enter your WhatsApp number",
                      minLength: { value: 10, message: "Enter a valid number" },
                    })}
                    placeholder="10-digit number"
                    inputMode="numeric"
                    className="form-input"
                  />
                </Field>
              </div>

              <Field label="Your message" error={errors.message?.message}>
                <textarea
                  {...register("message", {
                    required: "Tell us how we can help",
                    minLength: { value: 10, message: "Please add a little more detail" },
                  })}
                  placeholder="Tell us about the account, UC pack or support you need…"
                  rows={6}
                  className="form-input resize-none"
                />
              </Field>

              {state === "success" && (
                <motion.div
                  initial={false}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 border-l-2 border-[var(--accent)] bg-[var(--accent)]/[.07] px-3 py-2.5"
                >
                  <CircleCheck className="shrink-0 text-[13px] text-[var(--accent)]" />
                  <p className="text-[11.5px] text-[var(--accent)]">Message sent to the support inbox.</p>
                </motion.div>
              )}
              {state === "error" && (
                <div className="border-l-2 border-[var(--danger)] bg-[var(--danger)]/[.07] px-3 py-2.5">
                  <p className="text-[11.5px] text-[var(--danger)]">
                    We couldn&apos;t send this message. Please try again in a moment.
                  </p>
                </div>
              )}

              <button disabled={isSubmitting} className="btn-primary w-fit">
                <Send />
                {isSubmitting ? "Sending…" : "Send support message"}
              </button>
            </form>
          </section>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function Field({ label, error, children }: FieldProps) {
  return (
    <label className="grid gap-1.5">
      <span className="text-[11px] font-semibold text-[var(--text-soft)]">{label}</span>
      {children}
      {error && <span className="text-[11px] text-[var(--danger)]">{error}</span>}
    </label>
  );
}
