import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { CountryFlag, type CountryCode } from "@/components/site/CountryFlag";
import { Skeleton } from "@/components/ui/skeleton";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const APPLYBOARD_HOST = "https://app.applyboard.com";
const APPLYBOARD_RP_REF = "93093";

/** The only country names ApplyBoard's embedded search accepts as defaults. */
export type ProgramSearchCountry = "United Kingdom" | "Canada" | "USA" | "Australia" | "Ireland";

const COUNTRIES: { value: ProgramSearchCountry; label: string; code: CountryCode }[] = [
  { value: "United Kingdom", label: "UK", code: "GB" },
  { value: "Canada", label: "Canada", code: "CA" },
  { value: "USA", label: "USA", code: "US" },
  { value: "Australia", label: "Australia", code: "AU" },
  { value: "Ireland", label: "Ireland", code: "IE" },
];

function searchUrl(countries: ProgramSearchCountry[]): string {
  const params = new URLSearchParams({ rp_ref: APPLYBOARD_RP_REF, countries: countries.join(",") });
  return `${APPLYBOARD_HOST}/embedded_search?${params.toString()}`;
}

export function ProgramSearch({
  eyebrow = "Programme search",
  title = "Find the course. See the school. Then talk to us.",
  description = "Search thousands of programmes across our partner schools. Pick a country to narrow it down.",
  defaultCountries = [],
  showCountryPicker = true,
  placement,
  className,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  defaultCountries?: ProgramSearchCountry[];
  showCountryPicker?: boolean;
  placement: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [countries, setCountries] = useState<ProgramSearchCountry[]>(defaultCountries);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          track("program_search_view", { placement });
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [placement]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const resize = new ResizeObserver(([entry]) => setCompact(entry.contentRect.width <= 720));
    resize.observe(node);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    let reported = false;
    const onBlur = () => {
      if (reported || document.activeElement !== iframeRef.current) return;
      reported = true;
      track("program_search_interact", { placement, countries: countries.join(",") || "all" });
    };
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, [placement, countries]);

  const toggle = (country: ProgramSearchCountry) => {
    const next = countries.includes(country) ? countries.filter((item) => item !== country) : [...countries, country];
    setCountries(next);
    setLoaded(false);
    track("program_search_country", { placement, country, selected: !countries.includes(country) });
  };

  return (
    <div className={cn("rounded-3xl border border-border/60 bg-card p-5 shadow-card md:p-8", className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
            <Search className="h-3.5 w-3.5" /> {eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-bold leading-tight text-primary md:text-3xl">{title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">{description}</p>
        </div>
      </div>

      {showCountryPicker && (
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by country">
          {COUNTRIES.map((country) => {
            const active = countries.includes(country.value);
            return (
              <button
                key={country.value}
                type="button"
                aria-pressed={active}
                onClick={() => toggle(country.value)}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-smooth",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border/70 bg-background text-foreground hover:border-primary/40",
                )}
              >
                <CountryFlag code={country.code} title={country.label} className="h-3.5 w-auto rounded-sm" />
                {country.label}
              </button>
            );
          })}
        </div>
      )}

      <div
        ref={containerRef}
        className="relative mt-5 w-full overflow-hidden rounded-2xl bg-muted/40 transition-[height] duration-300"
        style={{ height: compact ? 525 : 350 }}
      >
        {(!visible || !loaded) && <Skeleton className="absolute inset-0 rounded-2xl" />}
        {visible && (
          <iframe
            ref={iframeRef}
            key={countries.join(",")}
            src={searchUrl(countries)}
            title="Search study programmes with ApplyBoard"
            scrolling="no"
            loading="lazy"
            onLoad={() => setLoaded(true)}
            className={cn("relative h-full w-full border-0 transition-opacity", loaded ? "opacity-100" : "opacity-0")}
          />
        )}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Found something you like? Send us the programme and we’ll check your fit and handle the application.
      </p>
    </div>
  );
}
