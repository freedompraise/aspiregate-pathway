import { ApplyNowLink } from "@/components/site/ApplyNowLink";
import { Button } from "@/components/ui/button";
import { ArrowRight, MessageCircle } from "lucide-react";
import { SITE_CONFIG } from "@/lib/siteConfig";

const CTASection = ({
  title = "Ready to start your study abroad journey?",
  subtitle = "Share a few details about your goals. We will review your application and get back to you with clear next steps.",
}: { title?: string; subtitle?: string }) => (
  <section className="bg-wax py-16 md:py-24">
    <div className="container">
      <div className="max-w-3xl rounded-md bg-gold p-8 text-gold-foreground md:p-12">
        <h2 className="text-4xl leading-[0.95] md:text-6xl">{title}</h2>
        <p className="mt-4 max-w-2xl text-lg font-medium leading-relaxed">{subtitle}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild variant="cta" size="xl" className="rounded-md">
            <ApplyNowLink>
              Apply now <ArrowRight className="h-5 w-5" />
            </ApplyNowLink>
          </Button>
          <Button asChild variant="whatsapp" size="xl" className="rounded-md">
            <a href={SITE_CONFIG.whatsappUrl} target="_blank" rel="noreferrer">
              <MessageCircle className="h-5 w-5" /> Chat on WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </div>
  </section>
);

export default CTASection;
