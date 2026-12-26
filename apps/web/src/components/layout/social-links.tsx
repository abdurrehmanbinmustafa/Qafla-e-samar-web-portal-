type SocialLinksProps = { placement: "header" | "footer" };

const socialProfiles = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/share/1EdLFh5XSX/",
    icon: <path d="M13.5 21v-7.2h2.4l.4-2.8h-2.8V9.2c0-.8.3-1.4 1.4-1.4h1.5V5.3c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8V11H8v2.8h2.5V21h3z" />,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/qaflaesamar?stkn=OWhlNXdzZmxoMmF0",
    icon: <><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.7" cy="6.6" r="0.8" fill="currentColor" stroke="none" /></>,
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@qafla.e.samar",
    icon: <path d="M19.6 7.6a6.6 6.6 0 0 1-4.1-1.4v8.1a5.8 5.8 0 1 1-5-5.7v3.1a2.8 2.8 0 1 0 2 2.7V2.5h3a6.6 6.6 0 0 0 4.1 4.1v3Z" />,
  },
];

export function SocialLinks({ placement }: SocialLinksProps) {
  return (
    <nav className={`social-links social-links-${placement}`} aria-label="Social media">
      {socialProfiles.map((profile) => (
        <a href={profile.href} key={profile.name} target="_blank" rel="noreferrer" aria-label={profile.name} title={profile.name}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill={profile.name === "Facebook" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            {profile.icon}
          </svg>
        </a>
      ))}
    </nav>
  );
}
