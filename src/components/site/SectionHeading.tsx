const SectionHeading = ({
  title,
  description,
  align = "left",
  id,
}: {
  /** Accepted for older call sites; section labels above headings are not shown. */
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  /** Optional id for the title heading (e.g. section `aria-labelledby`). */
  id?: string;
}) => (
  <div className={`mb-10 max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}>
    <h2 id={id} className="text-4xl leading-[0.95] text-primary md:text-5xl">
      {title}
    </h2>
    {description && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{description}</p>}
  </div>
);

export default SectionHeading;
