export const PATH_RULES: [RegExp, string][];
export const CONTENT_RULES: [RegExp, string][];
export function checkPath(p: string, publishable?: Set<string>): string[];
export function checkText(p: string, text: string, publishable?: Set<string>): string[];
export function publishableAnswers(record: { practiceAnswers?: boolean; approvals: { item: string }[] } | null): Set<string>;
