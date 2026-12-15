import { describe, expect, it } from "vitest";
import { celebrities, celebrityStats } from "../data/seed";
import { getComparisonMetrics } from "./compare";

describe("getComparisonMetrics", () => {
  it("keeps unavailable net worth unknown instead of treating it as zero", () => {
    const funke = celebrities.find((c) => c.slug === "funke-akindele")!;
    const tems = celebrities.find((c) => c.slug === "tems")!;
    const metrics = getComparisonMetrics(funke, tems, celebrityStats);
    const wealth = metrics.find((metric) => metric.label === "Estimated net worth");
    expect(wealth?.left).toBeNull();
    expect(wealth?.right).toContain("estimate");
    expect(wealth?.leader).toBeNull();
  });

  it("does not declare a leader for text-only fields", () => {
    const a = celebrities[0];
    const b = celebrities[1];
    const metrics = getComparisonMetrics(a, b, celebrityStats);
    const country = metrics.find((m) => m.label === "Country of origin");
    const profession = metrics.find((m) => m.label === "Profession");
    expect(country?.leader).toBeNull();
    expect(profession?.leader).toBeNull();
  });

  it("picks a leader for net worth only when both values are known", () => {
    const davido = celebrities.find((c) => c.slug === "davido")!;
    const burna = celebrities.find((c) => c.slug === "burna-boy")!;
    const metrics = getComparisonMetrics(davido, burna, celebrityStats);
    const wealth = metrics.find((m) => m.label === "Estimated net worth");
    expect(wealth?.leader).toBe("right"); // burna 12M > davido 10M (sample)
  });
});
