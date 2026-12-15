import type { Celebrity, CelebrityStat } from "../types";

export type ComparisonMetric = {
  label: string;
  left: string | null;
  right: string | null;
  leader: "left" | "right" | "tie" | null;
  note?: string;
  kind?: "text" | "money" | "number";
};

function fmtMoney(stat: CelebrityStat | undefined): string | null {
  if (!stat || stat.numericValue == null) return null;
  const v = stat.numericValue;
  const abs = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  const money = abs >= 1_000_000_000 ? `${sign}$${(abs / 1_000_000_000).toFixed(1)}B`
    : abs >= 1_000_000 ? `${sign}$${(abs / 1_000_000).toFixed(1)}M`
    : `${sign}$${abs.toLocaleString()}`;
  return `${money}${stat.isEstimate ? " (estimate)" : ""}`;
}

export function getNetWorthStat(stats: CelebrityStat[], celebrityId: string): CelebrityStat | undefined {
  return stats.find((s) => s.celebrityId === celebrityId && s.statType === "net_worth" && s.reviewStatus !== "needs_review");
}

export function getComparisonMetrics(left: Celebrity, right: Celebrity, stats: CelebrityStat[]): ComparisonMetric[] {
  const leftYears = left.careerStartYear ? `${left.careerStartYear}–present` : null;
  const rightYears = right.careerStartYear ? `${right.careerStartYear}–present` : null;
  const leftAwards = left.awards?.length ? String(left.awards.length) : null;
  const rightAwards = right.awards?.length ? String(right.awards.length) : null;
  const leftNet = getNetWorthStat(stats, left.id);
  const rightNet = getNetWorthStat(stats, right.id);
  const leftNetVal = leftNet?.numericValue ?? null;
  const rightNetVal = rightNet?.numericValue ?? null;

  let netLeader: ComparisonMetric["leader"] = null;
  if (leftNetVal != null && rightNetVal != null) {
    if (leftNetVal > rightNetVal) netLeader = "left";
    else if (rightNetVal > leftNetVal) netLeader = "right";
    else netLeader = "tie";
  }

  let awardsLeader: ComparisonMetric["leader"] = null;
  if (left.awards?.length && right.awards?.length) {
    if (left.awards.length > right.awards.length) awardsLeader = "left";
    else if (right.awards.length > left.awards.length) awardsLeader = "right";
    else awardsLeader = "tie";
  }

  const leftActive = left.careerStartYear ? new Date().getFullYear() - left.careerStartYear : null;
  const rightActive = right.careerStartYear ? new Date().getFullYear() - right.careerStartYear : null;
  let activeLeader: ComparisonMetric["leader"] = null;
  if (leftActive != null && rightActive != null) {
    if (leftActive > rightActive) activeLeader = "left";
    else if (rightActive > leftActive) activeLeader = "right";
    else activeLeader = "tie";
  }

  return [
    { label: "Country of origin", left: left.countryOfOrigin || null, right: right.countryOfOrigin || null, leader: null, kind: "text" },
    { label: "Profession", left: left.profession || null, right: right.profession || null, leader: null, kind: "text" },
    { label: "Years active", left: leftYears, right: rightYears, leader: activeLeader, note: "Based on documented career start year; not a measure of impact.", kind: "text" },
    { label: "Awards & nominations (listed)", left: leftAwards, right: rightAwards, leader: awardsLeader, note: "Count reflects items in this record, not a complete awards inventory.", kind: "number" },
    { label: "Estimated net worth", left: fmtMoney(leftNet), right: fmtMoney(rightNet), leader: netLeader, note: "Estimates vary by source/date/method. Not audited financial information.", kind: "money" },
    { label: "Businesses / ventures (listed)", left: left.businesses.length ? String(left.businesses.length) : "None listed", right: right.businesses.length ? String(right.businesses.length) : "None listed", leader: null, note: "Only publicly documented ventures included in this record.", kind: "number" },
  ];
}

export function formatObserved(value?: string) {
  if (!value) return "Date unknown";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}
