"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Dictionary, Locale } from "@/lib/i18n";

export function ContactQuoteForm({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState("Multi Day Brand Campaign");
  const [estimatedDays, setEstimatedDays] = useState(2);
  const [budgetRange, setBudgetRange] = useState("Rp 10.000.000 to Rp 25.000.000");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          company: company || undefined,
          projectType,
          estimatedDays,
          budgetRange,
          message,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error || "Please complete all fields.");
        setSubmitting(false);
        return;
      }
      setDone(true);
    } catch {
      setError("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <Card surface="linen" className="text-center space-y-4 py-10">
        <CheckCircle2 className="h-12 w-12 text-olive mx-auto" />
        <h2 className="font-serif text-2xl font-medium text-charcoal">{dict.contact.quoteTitle}</h2>
        <p className="text-sm text-umber max-w-md mx-auto">{dict.contact.quoteSuccess}</p>
        <Button type="button" variant="secondary" onClick={() => setDone(false)}>
          {lang === "id" ? "Kirim Permintaan Lain" : "Send Another Inquiry"}
        </Button>
      </Card>
    );
  }

  return (
    <Card surface="linen">
      <h2 className="font-serif text-2xl font-medium text-charcoal mb-4">
        {dict.contact.quoteTitle}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error ? (
          <p className="rounded-xl border border-brick/40 bg-brick/10 px-4 py-2.5 text-xs text-brick">
            {error}
          </p>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="q-name" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
              {dict.booking.name} *
            </label>
            <input
              id="q-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5 text-charcoal"
            />
          </div>
          <div>
            <label htmlFor="q-email" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
              {dict.booking.email} *
            </label>
            <input
              id="q-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5 text-charcoal"
            />
          </div>
          <div>
            <label htmlFor="q-phone" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
              {dict.booking.whatsapp} *
            </label>
            <input
              id="q-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5 text-charcoal"
            />
          </div>
          <div>
            <label htmlFor="q-company" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
              {dict.booking.company}
            </label>
            <input
              id="q-company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5 text-charcoal"
            />
          </div>
          <div>
            <label htmlFor="q-type" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
              {dict.contact.projectType}
            </label>
            <select
              id="q-type"
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
              className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5 text-charcoal"
            >
              <option value="Multi Day Brand Campaign">Multi Day Brand Campaign</option>
              <option value="Monthly Ecommerce Retainer">Monthly Ecommerce Retainer</option>
              <option value="Podcast Season Production">Podcast Season Production</option>
              <option value="Corporate Event / Webinar">Corporate Event / Webinar</option>
              <option value="Outdoor + Studio Hybrid">Outdoor + Studio Hybrid</option>
            </select>
          </div>
          <div>
            <label htmlFor="q-days" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
              {dict.contact.estimatedDays}
            </label>
            <input
              id="q-days"
              type="number"
              min={1}
              max={60}
              value={estimatedDays}
              onChange={(e) => setEstimatedDays(Number(e.target.value) || 1)}
              className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5 text-charcoal"
            />
          </div>
        </div>

        <div>
          <label htmlFor="q-budget" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
            {dict.contact.budgetRange}
          </label>
          <select
            id="q-budget"
            value={budgetRange}
            onChange={(e) => setBudgetRange(e.target.value)}
            className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5 text-charcoal"
          >
            <option value="Rp 5.000.000 to Rp 10.000.000">Rp 5.000.000 to Rp 10.000.000</option>
            <option value="Rp 10.000.000 to Rp 25.000.000">Rp 10.000.000 to Rp 25.000.000</option>
            <option value="Rp 25.000.000 to Rp 50.000.000">Rp 25.000.000 to Rp 50.000.000</option>
            <option value="Above Rp 50.000.000">Above Rp 50.000.000</option>
          </select>
        </div>

        <div>
          <label htmlFor="q-msg" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
            {dict.contact.message} *
          </label>
          <textarea
            id="q-msg"
            required
            rows={4}
            minLength={10}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5 text-charcoal"
          />
        </div>

        <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
          <Send className="h-4 w-4" />
          {submitting ? dict.common.loading : dict.contact.sendQuote}
        </Button>
      </form>
    </Card>
  );
}

