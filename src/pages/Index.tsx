import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, MessageCircle } from "lucide-react";
import { ApplyNowLink } from "@/components/site/ApplyNowLink";
import Layout from "@/components/site/Layout";
import SectionHeading from "@/components/site/SectionHeading";
import CTASection from "@/components/site/CTASection";
import { CountryFlag, type CountryCode } from "@/components/site/CountryFlag";
import { ProgramSearch } from "@/components/site/ProgramSearch";
import { formatUsd } from "@/data/englishTests";
import { useVoucherTests } from "@/hooks/useVoucherTests";
import { SITE_CONFIG } from "@/lib/siteConfig";

const trust = [
  { title: "Free guidance", desc: "Get started without paying unnecessary service fees." },
  { title: "Application support", desc: "Understand what to submit and when to submit it." },
  { title: "Visa preparation", desc: "Get help organising documents and preparing properly." },
  { title: "Arrival support", desc: "Practical guidance before and after you travel." },
];

const benefits = [
  { title: "Guidance at no cost to you", desc: "AspireGate helps students access study abroad support without paying unnecessary consultation or service fees." },
  { title: "End-to-end support", desc: "From consultation and applications to visa documents, pre-departure planning, and arrival support." },
  { title: "Personalised recommendations", desc: "Options based on your academic profile, budget, career plans, destination, and timeline." },
  { title: "Clear communication", desc: "Know what stage you are in, what documents are required, and what action to take next." },
  { title: "Honest guidance", desc: "We do not promise guaranteed admission or visas. We help you prepare carefully and avoid mistakes." },
  { title: "Support beyond admission", desc: "Offer acceptance, deposit steps, CAS/COE guidance, visa prep, travel and arrival." },
];

const destinations: { name: string; code: CountryCode }[] = [
  { name: "United Kingdom", code: "GB" },
  { name: "Canada", code: "CA" },
  { name: "United States", code: "US" },
  { name: "Ireland", code: "IE" },
  { name: "Germany", code: "DE" },
  { name: "Australia", code: "AU" },
  { name: "France", code: "FR" },
  { name: "United Arab Emirates", code: "AE" },
];

const steps = [
  { title: "Apply for a free consultation", desc: "Submit your details: background, goals, preferred destination, and timeline." },
  { title: "Get your profile reviewed", desc: "We assess your qualifications, documents, budget, and study goals." },
  { title: "Choose your best options", desc: "We recommend suitable countries, courses, and universities." },
  { title: "Prepare and submit applications", desc: "We guide your documents, applications, and follow-up." },
  { title: "Prepare for admission, visa, and travel", desc: "We help you understand what comes next after an offer." },
];

const audiences = [
  { title: "Secondary school leavers", desc: "Foundation, pathway, diploma, or undergraduate programmes. We help you understand your routes." },
  { title: "University graduates", desc: "Master's, MBA, postgraduate diploma, or professional programmes." },
  { title: "Working professionals", desc: "Upgrade your career through internationally recognised education." },
  { title: "Students with lower grades", desc: "Pathway, foundation, pre-master's, and flexible-entry institutions." },
  { title: "Parents and guardians", desc: "Understand the process, documents, timelines, and key decisions." },
];

const questions = [
  "Which country is best for my course?",
  "Which universities can accept my results?",
  "Can I apply without IELTS?",
  "What documents do I need?",
  "How much money should I prepare?",
  "What happens after I get admission?",
  "How do I avoid mistakes during the visa stage?",
];

const readinessSteps = [
  { title: "Check your eligibility", desc: "See if you meet the basic requirements for a study permit.", dot: "bg-accent text-accent-foreground" },
  { title: "Assess your profile", desc: "Get an honest score on academics, finances, ties and more.", dot: "bg-gold text-gold-foreground" },
  { title: "Get your next steps", desc: "Leave with a clear list of what still needs work.", dot: "bg-action text-action-foreground" },
];

function VoucherPreview() {
  const tests = useVoucherTests();
  return (
    <ul className="divide-y divide-border border-y border-border">
      {tests
        .filter((test) => test.available)
        .map((test) => (
          <li key={test.id}>
            <Link
              to="/services#tests"
              className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-0.5 py-4 transition-smooth hover:bg-card sm:grid-cols-[10rem_1fr_auto] sm:px-3"
            >
              <span className="text-sm font-semibold text-muted-foreground">{test.vendor}</span>
              <span className="order-3 col-span-2 font-semibold text-primary sm:order-none sm:col-span-1">{test.title}</span>
              <span className="row-start-1 text-right font-display text-3xl leading-none tabular-nums text-primary sm:row-auto">
                {formatUsd(test.priceUSD)}
              </span>
            </Link>
          </li>
        ))}
    </ul>
  );
}

const Hero = () => (
  <section className="bg-wax relative overflow-hidden [background-position:0_-4.5rem]">
    <div className="relative px-3 pb-6 pt-3 md:px-[1.6vw] md:pb-0 md:pt-0">
      <div className="relative md:w-[80vw] md:max-w-[78rem]">
        <picture aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
          <source srcSet="/plates/yellow-panel.webp" type="image/webp" />
          <img src="/plates/yellow-panel.png" alt="" width={1600} height={800} className="h-full w-full object-fill" />
        </picture>
        <div className="relative rounded-md bg-gold px-5 py-7 md:rounded-none md:bg-transparent md:py-[2vw] md:pl-[4.7vw] md:pr-[3.5vw]">
          <h1 className="text-[clamp(3rem,7.9vw,7.75rem)] leading-[0.8] tracking-[-0.025em] text-primary md:whitespace-nowrap">
            Study abroad <br className="hidden md:inline" />
            without the guesswork.
          </h1>
          <p className="mt-3 max-w-[34rem] text-lg font-bold leading-tight text-primary md:text-[1.375rem]">
            Free, honest guidance from first question to arrival, for Nigerian students and professionals.
          </p>
          <ProgramSearch variant="panel" placement="home_hero" className="mt-3 max-w-[56rem]">
            <Button asChild variant="whatsapp" size="lg" className="h-12 gap-2.5 rounded-md px-5 text-lg md:text-[1.3125rem]">
              <a href={SITE_CONFIG.whatsappUrl} target="_blank" rel="noreferrer">
                <MessageCircle className="h-6 w-6" strokeWidth={2.5} aria-hidden /> Chat on WhatsApp
              </a>
            </Button>
          </ProgramSearch>
        </div>
      </div>
    </div>

    <div className="relative mx-3 mt-3 rounded-md bg-primary/90 px-5 py-6 text-primary-foreground md:mx-0 md:mt-0 md:rounded-none md:bg-gradient-to-b md:from-primary/0 md:via-primary/80 md:to-primary md:px-[4.7vw] md:pb-8 md:pl-[6.3vw] md:pt-2">
      <h2 className="font-sans text-[1.625rem] font-bold leading-tight tracking-tight md:text-[2.0625rem]">
        <Link
          to={SITE_CONFIG.canadaReadinessPath}
          className="decoration-gold decoration-2 underline-offset-4 hover:underline"
        >
          Check your Canada study permit readiness
          <ArrowRight className="ml-2 inline h-6 w-6 align-[-0.15em]" aria-hidden />
        </Link>
      </h2>
      <ol className="mt-4 grid gap-5 md:grid-cols-3 md:gap-0 md:divide-x md:divide-primary-foreground/30">
        {readinessSteps.map((step, i) => (
          <li key={step.title} className="flex gap-3.5 md:px-6 md:first:pl-0">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-sans text-xl font-bold ${step.dot}`}
            >
              {i + 1}
            </span>
            <div>
              <h3 className="font-sans text-lg font-bold leading-tight">{step.title}</h3>
              <p className="mt-1 text-sm leading-snug text-primary-foreground/85">{step.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

const Index = () => (
  <Layout>
    <Hero />

    {/* TRUST */}
    <section className="border-b border-border">
      <dl className="container grid grid-cols-2 gap-px md:grid-cols-4">
        {trust.map((t) => (
          <div key={t.title} className="py-7 pr-6">
            <dt className="font-display text-2xl leading-none text-primary">{t.title}</dt>
            <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.desc}</dd>
          </div>
        ))}
      </dl>
    </section>

    {/* PROBLEM */}
    <section className="container py-16 md:py-24">
      <div className="grid items-start gap-10 md:grid-cols-[5fr_7fr] md:gap-16">
        <div>
          <h2 className="text-4xl leading-[0.95] text-primary md:text-6xl">The study abroad process can feel overwhelming</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Many students want to study abroad but get stuck because they are unsure where to begin. A wrong step can
            waste time, money, and opportunities. AspireGate helps you move with a clear plan.
          </p>
        </div>
        <ul className="border-t-2 border-primary">
          {questions.map((q) => (
            <li key={q} className="border-b border-border py-4 text-lg font-medium text-primary">
              {q}
            </li>
          ))}
        </ul>
      </div>
    </section>

    {/* BENEFITS */}
    <section className="bg-primary py-16 text-primary-foreground md:py-24">
      <div className="container">
        <h2 className="max-w-3xl text-4xl leading-[0.95] md:text-6xl">Why students choose AspireGate</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-primary-foreground/80">
          Studying abroad is a major decision. You need a guide who can help you understand what applies to your own
          situation.
        </p>
        <div className="mt-12 grid gap-x-10 gap-y-9 md:grid-cols-2 lg:grid-cols-3">
          {benefits.map((b) => (
            <div key={b.title} className="border-t-2 border-gold pt-4">
              <h3 className="font-sans text-lg font-bold">{b.title}</h3>
              <p className="mt-2 leading-relaxed text-primary-foreground/80">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* AUDIENCE */}
    <section className="container py-16 md:py-24">
      <SectionHeading
        title="Who AspireGate is for"
        description="Built for students and professionals who want clear guidance toward studying abroad."
      />
      <div className="grid gap-x-10 md:grid-cols-2">
        {audiences.map((a) => (
          <div key={a.title} className="grid gap-1 border-t border-border py-5 sm:grid-cols-[14rem_1fr] sm:gap-6">
            <h3 className="font-sans text-lg font-bold text-primary">{a.title}</h3>
            <p className="text-muted-foreground">{a.desc}</p>
          </div>
        ))}
      </div>
    </section>

    {/* TEST VOUCHERS */}
    <section className="bg-secondary py-16 md:py-24">
      <div className="container grid gap-10 md:grid-cols-[5fr_7fr] md:gap-16">
        <div>
          <h2 className="text-4xl leading-[0.95] text-primary md:text-6xl">Book the test. We’ll sort the voucher.</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            PTE, TOEFL, Duolingo, GRE, and CELPIP at today’s prices. Pay us, we buy the voucher, you show up ready.
          </p>
          <Button asChild variant="cta" size="lg" className="mt-7 rounded-md text-base">
            <Link to="/services#tests">
              See the tests <ArrowRight className="h-5 w-5" />
            </Link>
          </Button>
        </div>
        <VoucherPreview />
      </div>
    </section>

    {/* DESTINATIONS */}
    <section className="container py-16 md:py-24">
      <SectionHeading
        title="Where can you study?"
        description="The right country depends on your course, budget, academic background, visa eligibility, career goals, and long-term plans."
      />
      <ul className="grid grid-cols-2 border-l border-t border-border md:grid-cols-4">
        {destinations.map((d) => (
          <li key={d.name} className="border-b border-r border-border p-5">
            <CountryFlag code={d.code} title={d.name} className="h-8 w-auto rounded-[2px]" />
            <p className="mt-3 font-semibold text-primary">{d.name}</p>
            {d.code === "CA" && (
              <Link
                to={SITE_CONFIG.canadaReadinessPath}
                className="mt-1 inline-block text-sm font-semibold text-action underline underline-offset-4"
              >
                Check permit readiness
              </Link>
            )}
          </li>
        ))}
      </ul>
      <Button asChild variant="outline" size="lg" className="mt-8 rounded-md border-2 border-primary text-base text-primary">
        <Link to="/destinations">
          Compare study destinations <ArrowRight className="h-5 w-5" />
        </Link>
      </Button>
    </section>

    {/* PROCESS */}
    <section className="border-t border-border py-16 md:py-24">
      <div className="container">
        <div>
          <h2 className="max-w-3xl text-4xl leading-[0.95] text-primary md:text-6xl">From first conversation to arrival</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-5 md:gap-6">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t-4 border-primary pt-4">
                <span className="font-display text-5xl leading-none text-action">{i + 1}</span>
                <h3 className="mt-3 font-sans text-lg font-bold leading-snug text-primary">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
            <Button asChild variant="cta" size="lg" className="rounded-md text-base">
              <ApplyNowLink>
                Start your application <ArrowRight className="h-5 w-5" />
              </ApplyNowLink>
            </Button>
            <Link to="/blog" className="font-semibold text-primary underline underline-offset-4">
              Read our study abroad guides
            </Link>
          </div>
        </div>
      </div>
    </section>

    <CTASection />
  </Layout>
);

export default Index;
