export interface InputSpec {
  name: string;
  label: string;
  min: number;
  max: number;
  default: number;
  /** Labels for the values min..max; the input is then shown as a list of choices. */
  options?: string[];
}
export interface ScenarioSpec {
  slug: string;
  file: string;
  inputs: InputSpec[];
  verify: 'all' | Record<string, number>[];
}
export type Inputs = Record<string, number>;
export function applyInputs(source: string, values: Inputs): string;
export function defaultInputs(scenario: ScenarioSpec): Inputs;
export function allInputs(scenario: ScenarioSpec): Inputs[];
export function verificationInputs(scenario: ScenarioSpec): Inputs[];
export function runKey(slug: string, values: Inputs): string;
export function parseInput(spec: InputSpec, raw: string): { ok: true; value: number } | { ok: false; error: string };
export function encodeText(s: string): string;
