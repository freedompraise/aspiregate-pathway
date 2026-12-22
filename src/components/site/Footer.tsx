import { Link } from "react-router-dom";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { destinations } from "@/data/destinationsData";
import { SITE_CONFIG } from "@/lib/siteConfig";
import { Logo } from "./Header";

const socialLinks = [
  {
    label: "Instagram",
    href: SITE_CONFIG.instagramUrl,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6" aria-hidden>
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: SITE_CONFIG.facebookUrl,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6" aria-hidden>
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    label: "TikTok",
    href: SITE_CONFIG.tiktokUrl,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6" aria-hidden>
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z" />
      </svg>
    ),
  },
] as const;

const linkClass = "text-primary-foreground/80 transition-smooth hover:text-gold";

const Footer = () => (
  <footer className="border-t-4 border-gold bg-primary text-primary-foreground">
    <div className="container grid gap-10 py-14 md:grid-cols-4">
      <div>
        <Logo />
        <p className="mt-4 max-w-xs text-sm leading-relaxed text-primary-foreground/80">
          Clear, honest study abroad guidance for Nigerian students and professionals, from application to arrival.
        </p>
        <div className="mt-5 flex items-center gap-4">
          {socialLinks.map(({ label, href, icon }) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className={linkClass}>
              {icon}
            </a>
          ))}
        </div>
      </div>
      <div>
        <h2 className="mb-3 text-xl">Explore</h2>
        <ul className="space-y-2 text-sm">
          <li><Link to="/" className={linkClass}>Home</Link></li>
          <li><Link to="/services" className={linkClass}>Services & process</Link></li>
          <li><Link to="/services#tests" className={linkClass}>Test vouchers</Link></li>
          <li><Link to="/destinations" className={linkClass}>Study destinations</Link></li>
          <li><Link to="/canada-readiness" className={linkClass}>Canada permit check</Link></li>
          <li><Link to="/blog" className={linkClass}>Blog</Link></li>
          <li><Link to="/apply_now" className={linkClass}>Apply now</Link></li>
          <li><Link to="/contact" className={linkClass}>FAQs & contact</Link></li>
        </ul>
      </div>
      <div>
        <h2 className="mb-3 text-xl">Destinations</h2>
        <ul className="space-y-2 text-sm">
          {destinations.map((d) => (
            <li key={d.slug}>
              <Link to={`/destinations#destination-panel-${d.slug}`} className={linkClass}>
                {d.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="mb-3 text-xl">Contact</h2>
        <ul className="space-y-2 text-sm">
          {[SITE_CONFIG.primaryEmail, SITE_CONFIG.consultationEmail, SITE_CONFIG.partnershipEmail].map((email) => (
            <li key={email} className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-gold" aria-hidden />
              <a href={`mailto:${email}`} className={`${linkClass} break-all`}>{email}</a>
            </li>
          ))}
          <li className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0 text-gold" aria-hidden />
            <a href={`tel:${SITE_CONFIG.phoneNumber}`} className={linkClass}>{SITE_CONFIG.phoneNumber}</a>
          </li>
          <li className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4 shrink-0 text-gold" aria-hidden />
            <a href={SITE_CONFIG.whatsappUrl} target="_blank" rel="noreferrer" className={linkClass}>Chat on WhatsApp</a>
          </li>
        </ul>
      </div>
    </div>
    <div className="border-t border-primary-foreground/15">
      <div className="container py-5 text-xs text-primary-foreground/70">
        © {new Date().getFullYear()} AspireGate Services Limited. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
