"use client";

import { useState, type FormEvent } from "react";

export default function RsvpForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const endpoint = process.env.NEXT_PUBLIC_RSVP_ENDPOINT;
    if (!endpoint) {
      setError("Online RSVPs are not open yet. Please contact the couple to confirm your attendance.");
      setStatus("error");
      return;
    }
    setStatus("sending");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(endpoint, { method: "POST", body: new FormData(event.currentTarget), signal: controller.signal, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Unable to send RSVP");
      setStatus("success");
    } catch {
      setError("Your RSVP could not be sent. Please try again or contact the couple directly.");
      setStatus("error");
    } finally {
      clearTimeout(timeout);
    }
  }

  return (
    <div className="rsvp-form-block w-form">
      {status !== "success" ? <form id="rsvp-form" name="RSVP Form" className="rsvp-form" onSubmit={submit}>
        <label className="sr-only" htmlFor="Name">Name</label>
        <input className="rsvp-text-field w-input" maxLength={256} name="Name" placeholder="Name" autoComplete="name" type="text" id="Name" required />
        <label className="sr-only" htmlFor="Email">Email</label>
        <input className="rsvp-text-field w-input" maxLength={256} name="Email" placeholder="Email" autoComplete="email" type="email" id="Email" required />
        <label className="sr-only" htmlFor="Number">Number of guests attending</label>
        <input className="rsvp-text-field w-input" name="Number" placeholder="Number of Guests Attending" type="number" min={1} max={20} step={1} id="Number" required />
        <label className="sr-only" htmlFor="Phone">Phone</label>
        <input className="rsvp-text-field w-input" maxLength={40} name="Phone" placeholder="Phone" autoComplete="tel" type="tel" id="Phone" required />
        <input type="submit" className="rsvp-submit-button w-button" value={status === "sending" ? "SENDING…" : "RSVP NOW"} disabled={status === "sending"} />
        <div className="rsvp-text-4">RSVP deadline: August 20, 2025</div>
      </form> : <div className="success-message rsvp-confirmation" role="status" tabIndex={-1}>Thank you! Your RSVP has been received. We can’t wait to celebrate with you.</div>}
      {status === "error" && <div className="error-message rsvp-error" role="alert">{error}</div>}
    </div>
  );
}
