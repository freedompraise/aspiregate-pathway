import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { CountryFlag } from "@/components/site/CountryFlag";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/lib/siteConfig";
import { cn } from "@/lib/utils";

export function ReadinessPromo({
  tone = "card",
  className,
}: {
  tone?: "card" | "banner" | "compact";
  className?: string;
}) {
  if (tone === "compact") {
    return (
      <Link
        to={SITE_CONFIG.canadaReadinessPath}
        className={cn(
          "group flex items-center justify-between gap-3 rounded-md border border-border bg-card px-4 py-3 text-sm transition-smooth hover:border-primary",
          className,
        )}
      >
        <span className="flex items-center gap-3">
          <CountryFlag code="CA" className="h-5 w-auto" title="Canada" />
          <span className="font-medium text-primary">Heading to Canada? Check your permit file first.</span>
        </span>
        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
      </Link>
    );
  }

  if (tone === "banner") {
    return (
      <div className={cn("rounded-md border-l-8 border-gold bg-primary px-6 py-7 text-primary-foreground md:px-8 md:py-8", className)}>
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-3xl leading-none md:text-4xl">See if your Canada study-permit file is ready</h2>
            <p className="mt-3 text-sm text-primary-foreground/80 md:text-base">
              A short check of school, funds, purpose, and papers — before you spend the filing fee.
            </p>
          </div>
          <Button asChild variant="cta" size="lg" className="shrink-0">
            <Link to={SITE_CONFIG.canadaReadinessPath}>
              Start the check <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("rounded-md border border-border bg-card p-6 md:p-8", className)}>
      <CountryFlag code="CA" className="h-8 w-auto" title="Canada" />
      <h2 className="mt-4 text-3xl leading-none text-primary">How ready is your Canada study-permit file?</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        A short check of school, funds, purpose, and papers. You leave with a score and a list of what still needs work.
      </p>
      <Button asChild variant="cta" className="mt-5">
        <Link to={SITE_CONFIG.canadaReadinessPath}>
          Check my Canada readiness <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}
