import { FormEvent, ReactNode, useEffect, useId, useRef, useState } from "react";
import { ArrowRight, BookOpen, Check, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountryFlag } from "@/components/site/CountryFlag";
import {
  SEARCH_COUNTRIES,
  STUDY_LEVELS,
  applyBoardSearchUrl,
  type ApplyBoardCountry,
} from "@/lib/applyboardSearch";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export type ProgramSearchCountry = ApplyBoardCountry;

/**
 * Programme search that hands off to ApplyBoard in a new tab. "panel" sits directly on the hero's yellow cloth and
 * leaves the heading to the page; "card" carries its own heading on a cotton field.
 */
export function ProgramSearch({
  title = "Find the course. See the school. Then talk to us.",
  description = "Search thousands of programmes across our partner schools. Pick a country to narrow it down.",
  defaultCountries = [],
  showCountryPicker = true,
  variant = "card",
  placement,
  className,
  children,
}: {
  title?: string;
  description?: string;
  defaultCountries?: ProgramSearchCountry[];
  showCountryPicker?: boolean;
  variant?: "card" | "panel";
  placement: string;
  className?: string;
  children?: ReactNode;
}) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [countries, setCountries] = useState<ProgramSearchCountry[]>(defaultCountries);

  useEffect(() => {
    const node = formRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      track("program_search_view", { placement });
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        track("program_search_view", { placement });
        observer.disconnect();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [placement]);

  const toggle = (country: ProgramSearchCountry) => {
    const selected = !countries.includes(country);
    setCountries(selected ? [...countries, country] : countries.filter((item) => item !== country));
    track("program_search_country", { placement, country, selected });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const url = applyBoardSearchUrl({ query, level, countries });
    track("program_search_submit", {
      placement,
      level: level || "any",
      countries: countries.join(",") || "all",
      has_query: query.trim().length > 0,
    });
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const panel = variant === "panel";
  const label = "block text-base font-bold text-primary md:text-[1.0625rem]";
  const field =
    "h-11 w-full rounded-md border-[1.5px] border-primary/70 bg-card pl-11 pr-3.5 text-base text-primary placeholder:text-primary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 md:h-10 md:text-[1.0625rem]";
  const fieldIcon = "pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-primary";

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      role="search"
      aria-label="Search study programmes on ApplyBoard"
      className={cn(!panel && "rounded-md border border-border bg-card p-5 md:p-8", className)}
    >
      {!panel && (
        <div className="mb-6 max-w-2xl">
          <h2 className="text-3xl leading-none text-primary md:text-4xl">{title}</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">{description}</p>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-[minmax(11rem,20rem)_minmax(0,1fr)] md:gap-x-6 md:gap-y-2.5">
        <div className="md:col-span-2 md:max-w-[28.5rem]">
          <label htmlFor={`${id}-q`} className={label}>
            What do you want to study?
          </label>
          <div className="relative mt-1">
            <BookOpen className={fieldIcon} aria-hidden />
            <input
              id={`${id}-q`}
              type="search"
              enterKeyHint="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="e.g. Nursing, Business, Computing"
              className={field}
            />
          </div>
        </div>

        <div className={cn(!showCountryPicker && "md:col-span-2 md:max-w-[24rem]")}>
          <label htmlFor={`${id}-level`} className={label}>
            Study level
          </label>
          <div className="relative mt-1">
            <GraduationCap className={fieldIcon} aria-hidden />
            <select
              id={`${id}-level`}
              value={level}
              onChange={(event) => setLevel(event.target.value)}
              className={cn(field, "cursor-pointer appearance-none bg-no-repeat pr-10")}
              style={{
                backgroundImage:
                  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='9' viewBox='0 0 14 9'%3E%3Cpath d='M1 1l6 6 6-6' fill='none' stroke='%23091335' stroke-width='2.5'/%3E%3C/svg%3E\")",
                backgroundPosition: "right 0.9rem center",
              }}
            >
              {STUDY_LEVELS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {showCountryPicker && (
          <fieldset>
            <legend className={label}>Country</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {SEARCH_COUNTRIES.map((country) => {
                const active = countries.includes(country.code);
                return (
                  <button
                    key={country.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggle(country.code)}
                    className={cn(
                      "inline-flex h-11 items-center gap-2 rounded-md border-[1.5px] px-2.5 text-base font-medium transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 md:h-10",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-primary/30 bg-card text-primary hover:border-primary",
                    )}
                  >
                    {active ? (
                      <Check className="h-5 w-5" aria-hidden />
                    ) : (
                      <CountryFlag code={country.code} className="h-[1.125rem] w-auto rounded-[2px]" />
                    )}
                    {country.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}
      </div>

      <div className={cn("mt-3 flex gap-2.5", panel ? "flex-col items-stretch sm:items-start" : "flex-wrap items-center")}>
        <Button
          type="submit"
          variant="cta"
          size="lg"
          className="h-auto min-h-12 w-full gap-3 whitespace-normal rounded-md px-7 py-2 text-lg sm:w-auto md:text-[1.3125rem]"
        >
          Search programmes on ApplyBoard <ArrowRight className="h-6 w-6" strokeWidth={2.75} aria-hidden />
          <span className="sr-only">(opens in a new tab)</span>
        </Button>
        {children}
      </div>
      {!panel && (
        <p className="mt-3 text-sm text-muted-foreground">
          Opens ApplyBoard in a new tab. Found a programme? Send it to us and we’ll check your fit.
        </p>
      )}
    </form>
  );
}
