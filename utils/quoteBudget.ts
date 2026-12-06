/**
 * Groupes de budget des demandes, tels que la liste « Mes devis » les
 * montre : bordure noire (gros), rose (moyen), aucune (petit ou non
 * renseigné). Le filtre Budget utilise les mêmes groupes et couleurs.
 */
import type { QuoteRequest } from "~/server/utils/quotes-types";

export type QuoteBudgetGroup = "high" | "mid" | "low";

/** "" = tous les budgets */
export type QuoteBudgetFilter = "" | QuoteBudgetGroup;

export const QUOTE_BUDGET_GROUPS: QuoteBudgetGroup[] = ["high", "mid", "low"];

export function quoteBudgetGroup(
  quote: Pick<QuoteRequest, "budget">,
): QuoteBudgetGroup {
  if (quote.budget === "lt_10000") return "high";
  if (quote.budget === "lt_4000") return "mid";
  return "low";
}

/** Petit rond de couleur : même trait que la bordure des cartes. */
export const QUOTE_BUDGET_SWATCH: Record<QuoteBudgetGroup, string> = {
  high: "border-2 border-dark/60",
  mid: "border-2 border-fuchsia-400/45",
  low: "border border-dark/20",
};
