"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { FaWhatsapp } from "react-icons/fa";
import { FiCheckCircle, FiClock, FiMail, FiSend, FiShield, FiArrowUpRight } from "react-icons/fi";
import { GridBackdrop, PageTitle, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useStoreSettings } from "@/lib/use-store-settings";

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
          index="07"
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
                className="group relative block overflow-hidden border border-[#3ddc97]/25 bg-[#0d0e13] p-5 transition-colors hover:border-[#3ddc97]/50"
              >
                <span className="absolute -left-px -top-px h-3 w-3 border-l border-t border-[#3ddc97]" />
                <div className="flex items-start justify-between">
                  <FaWhatsapp className="text-[26px] text-[#3ddc97]" />
                  <FiArrowUpRight className="text-[15px] text-[#5c5e58] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#3ddc97]" />
                </div>
                <p className="mt-4 font-mono text-[8.5px] font-bold uppercase tracking-[.18em] text-[#3ddc97]">
                  Fastest response
                </p>
                <h2 className="mt-1.5 font-display text-[17px] font-black uppercase leading-tight tracking-[-.01em] text-[#f4f4f2]">
                  Official WhatsApp Admin
                </h2>
                <p className="mt-1 font-mono text-[12px] tracking-[.04em] text-[#8a8c85]">+91 {whatsappNumber}</p>
              </a>
            )}

            <div className="border border-white/[.1] bg-[#0d0e13]">
              <div className="border-b border-white/[.09] px-4 py-2.5">
                <span className="font-mono text-[9px] font-bold uppercase tracking-[.18em] text-[#8a8c85]">
                  Service Details
                </span>
              </div>
              {[
                [FiClock, "Support hours", "Every day · prompt online responses"],
                [FiShield, "Official channel", "Use only the number shown on this website"],
                [FiMail, "Message support", "Leave a request with your purchase question"],
              ].map(([Icon, h, b], i) => {
                const IconComp = Icon as typeof FiClock;
                return (
                  <div key={h as string} className={`flex gap-3 px-4 py-3.5 ${i !== 0 ? "border-t border-white/[.09]" : ""}`}>
                    <IconComp className="mt-0.5 shrink-0 text-[13px] text-[#c8ff3d]" />
                    <div className="min-w-0">
                      <p className="font-mono text-[9px] font-bold uppercase tracking-[.12em] text-[#f4f4f2]">{h as string}</p>
                      <p className="mt-1 text-[11.5px] leading-5 text-[#8a8c85]">{b as string}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* ── Form ─────────────────────────────────────────── */}
          <section className="border border-white/[.1] bg-[#0d0e13]">
            <div className="border-b border-white/[.09] px-5 py-4 sm:px-6">
              <div className="section-mark">
                <span className="text-[#5c5e58]">MSG</span>
                Send a message
              </div>
              <h2 className="mt-3 font-display text-[22px] font-black uppercase leading-[1.05] tracking-[-.025em] text-[#f4f4f2]">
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
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 border-l-2 border-[#3ddc97] bg-[#3ddc97]/[.07] px-3 py-2.5"
                >
                  <FiCheckCircle className="shrink-0 text-[13px] text-[#3ddc97]" />
                  <p className="text-[11.5px] text-[#3ddc97]">Message sent to the support inbox.</p>
                </motion.div>
              )}
              {state === "error" && (
                <div className="border-l-2 border-[#ff5b5b] bg-[#ff5b5b]/[.07] px-3 py-2.5">
                  <p className="text-[11.5px] text-[#ff5b5b]">
                    We couldn&apos;t send this message. Please try again in a moment.
                  </p>
                </div>
              )}

              <button disabled={isSubmitting} className="btn-primary w-fit">
                <FiSend />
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
      <span className="font-mono text-[9px] font-bold uppercase tracking-[.14em] text-[#c3c4bf]">{label}</span>
      {children}
      {error && <span className="font-mono text-[9px] uppercase tracking-[.06em] text-[#ff5b5b]">{error}</span>}
    </label>
  );
}
