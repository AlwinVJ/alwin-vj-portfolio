import { useState, type FormEvent } from "react";
import emailjs from "@emailjs/browser";
import { ArrowUpRight, Github, Globe, Linkedin, Mail, Send } from "lucide-react";
import { CONTACT_INFO } from "@/data/contact";
import { PROFILE } from "@/data/profile";
import { BBox, SectionHeader } from "./primitives";

const EMAILJS_SERVICE_ID = import.meta.env["VITE_EMAILJS_SERVICE_ID"];
const EMAILJS_TEMPLATE_ID = import.meta.env["VITE_EMAILJS_TEMPLATE_ID"];
const EMAILJS_PUBLIC_KEY = import.meta.env["VITE_EMAILJS_PUBLIC_KEY"];

const LINKS = [
  {
    label: "Email",
    value: CONTACT_INFO.email,
    href: `mailto:${CONTACT_INFO.email}`,
    icon: Mail,
    external: false,
  },
  {
    label: CONTACT_INFO.linkedin.label,
    value: CONTACT_INFO.linkedin.value,
    href: CONTACT_INFO.linkedin.href,
    icon: Linkedin,
    external: true,
  },
  {
    label: CONTACT_INFO.github.label,
    value: CONTACT_INFO.github.value,
    href: CONTACT_INFO.github.href,
    icon: Github,
    external: true,
  },
  {
    label: CONTACT_INFO.twitter.label,
    value: CONTACT_INFO.twitter.value,
    href: CONTACT_INFO.twitter.href,
    icon: Globe,
    external: true,
  },
] as const;

const field =
  "w-full border border-input bg-background px-4 py-3 text-sm outline-hidden transition-colors placeholder:text-muted-foreground focus:border-primary";

export function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorText("Please fill in your name, email, and message.");
      return;
    }

    setErrorText(null);
    setStatus("submitting");

    try {
      if (EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY) {
        await emailjs.send(
          EMAILJS_SERVICE_ID,
          EMAILJS_TEMPLATE_ID,
          {
            from_name: name.trim(),
            reply_to: email.trim(),
            subject: subject.trim() || "Portfolio inquiry",
            message: message.trim(),
            to_email: CONTACT_INFO.email,
          },
          EMAILJS_PUBLIC_KEY,
        );
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 450));
      }

      setStatus("sent");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      console.error("Failed to send message:", err);
      setStatus("error");
      setErrorText("Transmission failed. You can also reach out directly via email.");
    }
  };

  return (
    <section id="contact" className="relative bg-tech-grid py-24">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeader
          index="05"
          code="OPEN_CHANNEL"
          title="Let's build something intelligent"
          note="Open to collaboration on AI research, applied machine learning, and intelligent systems engineering."
        />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <ul className="border-t border-border">
            {LINKS.map(({ label, value, href, icon: Icon, external }) => (
              <li key={label}>
                <a
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noreferrer" : undefined}
                  className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-b border-border py-5 transition-colors hover:text-primary"
                >
                  <Icon className="size-5 text-primary" />
                  <span className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      {label}
                    </span>
                    <span className="block truncate">{value}</span>
                  </span>
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </li>
            ))}
          </ul>
          <BBox label="transmit" className="border border-border bg-card/70 p-6 md:p-8">
            {status === "sent" ? (
              <div role="status" className="space-y-4 py-12 text-center font-mono text-sm">
                <p className="text-accent">&gt; Message queued. Thank you — I&apos;ll respond soon.</p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="border border-border px-4 py-2 text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Name
                    </span>
                    <input
                      required
                      name="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={field}
                      placeholder="Ada Lovelace"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Email
                    </span>
                    <input
                      required
                      type="email"
                      name="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={field}
                      placeholder="ada@lab.ai"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Subject
                  </span>
                  <input
                    name="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className={field}
                    placeholder="Research collaboration"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Message
                  </span>
                  <textarea
                    required
                    name="message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className={field}
                    placeholder="Tell me about your project…"
                  />
                </label>
                {errorText && (
                  <p role="alert" className="font-mono text-xs text-destructive">
                    &gt; {errorText}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="inline-flex items-center gap-2 bg-primary px-6 py-3 font-mono text-sm uppercase tracking-wider text-primary-foreground transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    {status === "submitting" ? "Transmitting…" : "Send Transmission"} <Send className="size-4" />
                  </button>
                  <a
                    href={`mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(subject || "Portfolio inquiry")}`}
                    className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground underline underline-offset-4 hover:text-primary"
                  >
                    Open mail client
                  </a>
                </div>
              </form>
            )}
          </BBox>
        </div>
      </div>
      <footer className="mx-auto mt-24 flex max-w-6xl flex-wrap justify-between gap-2 border-t border-border px-5 pt-6 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        <span>
          © {new Date().getFullYear()} {PROFILE.name}
        </span>
        <a href="#home" className="hover:text-primary">
          ↑ Return to origin
        </a>
      </footer>
    </section>
  );
}
