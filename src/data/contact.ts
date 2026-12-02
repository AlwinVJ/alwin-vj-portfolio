export const CONTACT_INFO = {
  email: import.meta.env["VITE_CONTACT_EMAIL"] || "alwinvj.aidev@gmail.com",
  linkedin: {
    label: "LinkedIn",
    value: "linkedin.com/in/alwinvj",
    href: "https://linkedin.com/in/alwinvj",
  },
  github: {
    label: "GitHub",
    value: "github.com/alwinvj",
    href: "https://github.com/alwinvj",
  },
  twitter: {
    label: "X / Twitter",
    value: "x.com/alwinvj",
    href: "https://x.com/AlwinVJ5",
  },
} as const;

export function buildGmailComposeUrl(subject?: string, body?: string): string {
  const base = `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_INFO.email}`;
  const params = new URLSearchParams();
  if (subject?.trim()) params.set("su", subject.trim());
  if (body?.trim()) params.set("body", body.trim());
  const query = params.toString();
  return query ? `${base}&${query}` : base;
}
