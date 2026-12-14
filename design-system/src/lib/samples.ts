import { seedTenders } from "@/lib/mock-data";
import { aiPrequalified } from "@/lib/scoring";

/** Real seed tenders from the app's demo data, for previews that take a Tender. */
export const TENDERS = seedTenders();
export const YES = TENDERS.find((t) => aiPrequalified(t))!;
export const NO = TENDERS.find((t) => !aiPrequalified(t)) ?? YES;
export const aed = (n: number) => `AED ${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
