
export type Answer = "yes" | "no" | "unsure";

export type CheckStatus =
  | "MATCH"
  | "NOT_MATCHED"
  | "UNKNOWN";

export type OverallStatus =
  | "POTENTIAL_MATCH"
  | "MORE_INFO_NEEDED"
  | "CRITERIA_NOT_MET"
  | "NOT_APPLICABLE"
  | "INVALID_INPUT";

export interface ApplicantProfile {
  state: string;
  age: number | null;
  income: number | null;
  bpl: Answer;
  widowed: Answer;
  deathCertificate: Answer;
  gramSabha: Answer;
}

export interface SchemeRules {
  applicantMustBeWidowed?: boolean;
  minAge?: number;
  maxMonthlyIncome?: number;
  bplAlternative?: boolean;
  gramSabhaSelection?: boolean;
  husbandDeathCertificate?: boolean;
}

export interface Scheme {
  id: string;
  officialName: string;
  hindiName: string;
  state: string;
  verificationStatus: string;
  eligibility: SchemeRules;
  sourceUrls: string[];
  applicationUrl?: string;
}

export interface CriterionResult {
  criterion: string;
  status: CheckStatus;
  explanation: string;
}

export interface EligibilityResult {
  schemeId: string;
  schemeName: string;
  overallStatus: OverallStatus;
  criteria: CriterionResult[];
  disclaimer: string;
}

function checkAnswer(
  value: Answer
): CheckStatus {
  if (value === "yes") return "MATCH";
  if (value === "no") return "NOT_MATCHED";
  return "UNKNOWN";
}

function checkIncome(
  income: number | null,
  bpl: Answer,
  maximum: number,
  bplAlternative: boolean
): CheckStatus {
  if (income !== null && income <= maximum) {
    return "MATCH";
  }

  if (bplAlternative && bpl === "yes") {
    return "MATCH";
  }

  if (
    income !== null &&
    income > maximum &&
    bpl === "no"
  ) {
    return "NOT_MATCHED";
  }

  return "UNKNOWN";
}

export function evaluateScheme(
  profile: ApplicantProfile,
  scheme: Scheme
): EligibilityResult {
  const criteria: CriterionResult[] = [];

  if (
    profile.state.trim().toLowerCase() !==
    scheme.state.trim().toLowerCase()
  ) {
    return {
      schemeId: scheme.id,
      schemeName: scheme.officialName,
      overallStatus: "NOT_APPLICABLE",
      criteria: [],
      disclaimer:
        "This scheme is not listed for the applicant's state.",
    };
  }

  if (
    !Number.isInteger(profile.age) ||
    profile.age === null ||
    profile.age < 0 ||
    profile.age > 120
  ) {
    return {
      schemeId: scheme.id,
      schemeName: scheme.officialName,
      overallStatus: "INVALID_INPUT",
      criteria: [],
      disclaimer: "Please check the applicant's age.",
    };
  }

  if (
    profile.income !== null &&
    (!Number.isFinite(profile.income) ||
      profile.income < 0)
  ) {
    return {
      schemeId: scheme.id,
      schemeName: scheme.officialName,
      overallStatus: "INVALID_INPUT",
      criteria: [],
      disclaimer: "Please check the income entered.",
    };
  }

  const rules = scheme.eligibility;

  if (rules.applicantMustBeWidowed) {
    criteria.push({
      criterion: "Widowed status",
      status: checkAnswer(profile.widowed),
      explanation:
        "The scheme is intended for widowed applicants.",
    });
  }

  if (rules.minAge !== undefined) {
    criteria.push({
      criterion: "Minimum age",
      status:
        profile.age >= rules.minAge
          ? "MATCH"
          : "NOT_MATCHED",
      explanation:
        `Published minimum age: ${rules.minAge} years.`,
    });
  }

  if (rules.maxMonthlyIncome !== undefined) {
    criteria.push({
      criterion: "Income or BPL requirement",
      status: checkIncome(
        profile.income,
        profile.bpl,
        rules.maxMonthlyIncome,
        rules.bplAlternative ?? false
      ),
      explanation:
        `Published monthly income limit: ₹${rules.maxMonthlyIncome}, with the BPL alternative where specified.`,
    });
  }

  if (rules.gramSabhaSelection) {
    criteria.push({
      criterion: "Gram Sabha selection",
      status: checkAnswer(profile.gramSabha),
      explanation:
        "Selection in an open Gram Sabha meeting is listed as a criterion.",
    });
  }

  if (rules.husbandDeathCertificate) {
    criteria.push({
      criterion: "Husband's death certificate",
      status: checkAnswer(profile.deathCertificate),
      explanation:
        "The husband's death certificate is listed as a required document.",
    });
  }

  const hasFailed = criteria.some(
    (item) => item.status === "NOT_MATCHED"
  );

  const hasUnknown = criteria.some(
    (item) => item.status === "UNKNOWN"
  );

  let overallStatus: OverallStatus;

  if (hasFailed) {
    overallStatus = "CRITERIA_NOT_MET";
  } else if (hasUnknown) {
    overallStatus = "MORE_INFO_NEEDED";
  } else {
    overallStatus = "POTENTIAL_MATCH";
  }

  return {
    schemeId: scheme.id,
    schemeName: scheme.officialName,
    overallStatus,
    criteria,
    disclaimer:
      "This is an indicative assessment based on published information, not official eligibility approval. Confirm the current requirements with the relevant government department.",
  };
}
