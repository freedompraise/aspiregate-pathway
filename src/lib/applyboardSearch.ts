/**
 * ApplyBoard refuses to be framed (X-Frame-Options: sameorigin), so the site opens its search in a new tab with the
 * same filters its own embedded widget sends, plus our recruitment-partner reference.
 */
const APPLYBOARD_SEARCH = "https://app.applyboard.com/search";
export const APPLYBOARD_RP_REF = "93093";

export type ApplyBoardCountry = "CA" | "GB" | "US" | "AU" | "IE";

export const SEARCH_COUNTRIES: { code: ApplyBoardCountry; label: string }[] = [
  { code: "CA", label: "Canada" },
  { code: "GB", label: "UK" },
  { code: "US", label: "USA" },
  { code: "IE", label: "Ireland" },
  { code: "AU", label: "Australia" },
];

export const STUDY_LEVELS: { value: string; label: string }[] = [
  { value: "", label: "Any level" },
  { value: "bachelors", label: "Bachelor’s degree" },
  { value: "masters_degree", label: "Master’s degree" },
  { value: "post_graduate_diploma", label: "Postgraduate diploma" },
  { value: "post_graduate_certificate", label: "Postgraduate certificate" },
  { value: "diploma", label: "Diploma" },
  { value: "advanced_diploma", label: "Advanced diploma" },
  { value: "certificate", label: "Certificate" },
  { value: "3_year_bachelors", label: "3-year bachelor’s" },
  { value: "topup_degree", label: "Top-up degree" },
  { value: "integrated_masters", label: "Integrated master’s" },
  { value: "doctoral_phd", label: "PhD" },
  { value: "english", label: "English language (ESL)" },
  { value: "grade_12", label: "High school (Grade 12)" },
];

/** High-school and ESL levels only return results when ApplyBoard is told to include those school types. */
const SCHOOL_LEVELS = new Set(["grade_9", "grade_10", "grade_11", "grade_12", "english"]);

export function applyBoardSearchUrl({
  query = "",
  level = "",
  countries = [],
}: {
  query?: string;
  level?: string;
  countries?: ApplyBoardCountry[];
}): string {
  const params: [string, string][] = [["filter[nationality]", "NG"]];
  if (level) params.push(["filter[program_levels]", level]);
  if (SCHOOL_LEVELS.has(level)) params.push(["filter[school_types]", "3,4"]);
  params.push(["rp_ref", APPLYBOARD_RP_REF]);
  const q = query.trim();
  if (q) params.push(["filter[q]", q]);
  if (countries.length > 0) params.push(["filter[locations]", countries.join(",")]);
  return `${APPLYBOARD_SEARCH}?${new URLSearchParams(params).toString()}`;
}
