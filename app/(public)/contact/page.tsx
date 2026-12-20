"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in your name, email and message");
      return;
    }
    toast.success("Thanks for reaching out! Our support team will reply within 24 hours.");
    setForm({ name: "", email: "", subject: "", message: "" });
  }

  return (
    <div className="pixel-container py-16 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Get in touch</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">Contact PixelMart</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Questions about an order, a download, selling on PixelMart or a payment?
            Our support team is here to help.
          </p>
          <div className="mt-8 space-y-4">
            <div className="pixel-card flex items-start gap-3 p-4">
              <Mail className="mt-0.5 size-5 text-primary" />
              <div>
                <p className="text-sm font-semibold">Email Support</p>
                <p className="text-sm text-muted-foreground">hello@pixelmart.store</p>
              </div>
            </div>
            <div className="pixel-card flex items-start gap-3 p-4">
              <Phone className="mt-0.5 size-5 text-primary" />
              <div>
                <p className="text-sm font-semibold">Phone</p>
                <p className="text-sm text-muted-foreground">+1 (555) 014-8820</p>
              </div>
            </div>
            <div className="pixel-card flex items-start gap-3 p-4">
              <MapPin className="mt-0.5 size-5 text-primary" />
              <div>
                <p className="text-sm font-semibold">Office</p>
                <p className="text-sm text-muted-foreground">221 Market Street, San Francisco, CA</p>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={submit} className="pixel-card space-y-4 p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="contact-name">Name</label>
              <input
                id="contact-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="field-input"
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="contact-email">Email</label>
              <input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="field-input"
                placeholder="you@example.com"
              />
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="contact-subject">Subject</label>
            <input
              id="contact-subject"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="field-input"
              placeholder="How can we help?"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="contact-message">Message</label>
            <textarea
              id="contact-message"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="field-textarea min-h-36"
              placeholder="Write your message..."
            />
          </div>
          <button type="submit" className="btn-primary w-full sm:w-auto">
            Send Message <Send className="size-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
