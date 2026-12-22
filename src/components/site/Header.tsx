import { Link, NavLink } from "react-router-dom";
import { ApplyNowLink } from "@/components/site/ApplyNowLink";
import { Button } from "@/components/ui/button";
import { GraduationCap, Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  { to: "/services", label: "Services" },
  { to: "/destinations", label: "Destinations" },
  { to: "/services#tests", label: "Test vouchers" },
  { to: "/canada-readiness", label: "Canada check" },
  { to: "/blog", label: "Blog" },
  { to: "/contact", label: "Contact" },
];

export const Logo = ({ tone = "light" }: { tone?: "light" | "dark" }) => (
  <Link to="/" className="flex items-center gap-2.5" aria-label="AspireGate home">
    <span className="flex h-11 w-11 items-center justify-center rounded-md bg-card text-primary md:h-12 md:w-12">
      <GraduationCap className="h-7 w-7" aria-hidden />
    </span>
    <span
      className={`font-sans text-[1.625rem] font-bold leading-none tracking-tight md:text-[1.875rem] ${
        tone === "light" ? "text-primary-foreground" : "text-primary"
      }`}
    >
      AspireGate
    </span>
  </Link>
);

const Header = () => {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 w-full bg-wax">
      <div className="flex h-[4.5rem] items-center justify-between gap-4 px-4 md:px-[2.4vw]">
        <Logo />
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-[1.0625rem] font-semibold text-primary-foreground transition-smooth ${
                  isActive && !l.to.includes("#")
                    ? "bg-primary underline decoration-gold decoration-2 underline-offset-[6px]"
                    : "hover:bg-primary"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden xl:block">
          <Button asChild variant="cta" size="lg" className="h-12 rounded-md px-6 text-lg">
            <ApplyNowLink>Apply now</ApplyNowLink>
          </Button>
        </div>
        <button
          className="rounded-md bg-primary p-2.5 text-primary-foreground xl:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <div className="border-t-2 border-gold bg-primary xl:hidden">
          <nav className="container flex flex-col py-3" aria-label="Main">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `py-3 text-base font-semibold ${isActive ? "text-gold" : "text-primary-foreground"}`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <Button asChild variant="cta" size="lg" className="mt-2 rounded-md" onClick={() => setOpen(false)}>
              <ApplyNowLink>Apply now</ApplyNowLink>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
