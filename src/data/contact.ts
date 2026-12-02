export const CONTACT_INFO = {
  email: import.meta.env["VITE_CONTACT_EMAIL"] || "alwinvj05@gmail.com",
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
