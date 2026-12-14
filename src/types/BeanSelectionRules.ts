import { Translate, translateEnglish } from "@/i18n";
import { records } from "@/i18n/locales/en/records";
import { ConsensusBean } from "./BlutilsResult";

export namespace BeanSelectionRules {
    enum Rules {
        NO_BEANS = 0,
        ABSOLUTE_BEAN,
        TWICE_OF_SECOND_BEAN,
    }

    type ConsensusWithRule = {
        bean: ConsensusBean | undefined;
        rule: Rules;
    };

    export type RuleKind = "unanimous" | "majority" | "ambiguous" | "unresolved";

    export const RULE_KINDS: RuleKind[] = ["unanimous", "majority", "ambiguous", "unresolved"];

    /**
     * The English texts of every rule. To show them in the reader's language,
     * render `records.rules.<kind>.{label,summary,explanation}` with `t`.
     */
    export const RULE_INFO: Record<RuleKind, { label: string; summary: string; explanation: string }> =
        records.rules;

    /**
     * The rule as a word. Rule 0 is split: `ambiguous` when beans exist but
     * none wins, `unresolved` when there are no beans at all.
     */
    export function getRuleKind(consensusBeans: ConsensusBean[] | null | undefined): RuleKind {
        const { rule } = getMostProbableTaxon(consensusBeans);
        if (rule === Rules.ABSOLUTE_BEAN) return "unanimous";
        if (rule === Rules.TWICE_OF_SECOND_BEAN) return "majority";
        return consensusBeans && consensusBeans.length > 0 ? "ambiguous" : "unresolved";
    }

    /**
     * Get the description of the rule as a string
     * 
     * @param rule The rule to get the description for
     * @param t Translates the description (English by default)
     * @returns The rule description
     */
    export function getRuleDescription(rule: number, t: Translate = translateEnglish): string {
        switch (rule) {
            case Rules.NO_BEANS:
                return t("records.rules.unresolved.summary");
            case Rules.ABSOLUTE_BEAN:
                return t("records.rules.unanimous.summary");
            case Rules.TWICE_OF_SECOND_BEAN:
                return t("records.rules.majority.summary");
            default:
                throw new Error("Invalid rule");
        }
    }

    /**
     * Get the most probable taxon from the consensus beans
     *
     * The most probable taxon is determined as follows:
     *
     * 1. If there is only one consensus bean, return it as the most probable
     *    taxon
     *
     * 2. If there are more than one consensus beans, return the one with the most
     *    occurrences
     *
     * 3. If there are more than one consensus beans, return the one with the most
     *    occurrences, but only if it has at least twice the occurrences of the
     *    second most probable taxon
     *
     * @param consensusBeans
     * @returns The most probable taxon
     */
    export function getMostProbableTaxon(consensusBeans: ConsensusBean[] | null | undefined): ConsensusWithRule {
        const defaultBean = {
            bean: undefined,
            rule: Rules.NO_BEANS,
        };

        if (!consensusBeans) {
            return defaultBean;
        }

        if (consensusBeans.length === 1) {
            return {
                bean: consensusBeans[0],
                rule: Rules.ABSOLUTE_BEAN,
            };
        }

        if (consensusBeans.length > 1) {
            const orderedConsensusBeans = [...consensusBeans].sort(
                (a, b) => b.occurrences - a.occurrences
            );

            const first = orderedConsensusBeans[0];
            const second = orderedConsensusBeans[1];

            if (first && second && first.occurrences >= second.occurrences * 2) {
                return {
                    bean: first,
                    rule: Rules.TWICE_OF_SECOND_BEAN,
                };
            }
        }

        return defaultBean;
    }
}
