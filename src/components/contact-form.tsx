"use client";

import { useState } from "react";
import { site } from "@/data/site";

const ENDPOINT = "https://formspree.io/f/xqennzyg";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(response.statusText);
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={submit} className="contact-form">
      <label>
        Name
        <input name="name" autoComplete="name" required />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Message
        <textarea name="message" rows={5} required />
      </label>
      <button className="btn" disabled={status === "sending"}>
        {status === "sending" ? "Sending" : "Send message"}
      </button>
      <p role="status">
        {status === "sent" && "Sent. Thank you, I'll write back soon."}
        {status === "error" && (
          <>
            That didn&apos;t send. Please email <a className="link" href={`mailto:${site.email}`}>{site.email}</a>.
          </>
        )}
      </p>
    </form>
  );
}
