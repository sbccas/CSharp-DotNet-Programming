// Shared by the Lab L06/L07 simulations (src/labs/) and scripts/verify-lab-programs.mjs, so the
// program a student sees and the program compiled for verification are produced by the same code.

/** Escape a string for use inside a regular expression. */
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Put bounded input values into a reference program: the first declaration `int <name> = <number>;`
 * of each input gets the new value. Throws when a declaration is missing, so a renamed variable
 * cannot silently stop the input from working.
 */
export function applyInputs(source, values) {
  let out = source;
  for (const [name, value] of Object.entries(values)) {
    if (!Number.isInteger(value)) throw new Error(`Input ${name} must be an integer`);
    const re = new RegExp(`(\\bint ${esc(name)} = )-?\\d+;`);
    if (!re.test(out)) throw new Error(`No "int ${name} = <number>;" declaration in the program`);
    out = out.replace(re, `$1${value};`);
  }
  return out;
}

/** Default values of a scenario's inputs. */
export function defaultInputs(scenario) {
  return Object.fromEntries(scenario.inputs.map((i) => [i.name, i.default]));
}

/** Every combination of allowed input values (used when "verify" is "all"). */
export function allInputs(scenario) {
  let combos = [{}];
  for (const i of scenario.inputs) {
    const next = [];
    for (const c of combos) for (let v = i.min; v <= i.max; v++) next.push({ ...c, [i.name]: v });
    combos = next;
  }
  return combos;
}

/** The input combinations whose behaviour is checked against real runs. */
export function verificationInputs(scenario) {
  return scenario.verify === 'all' ? allInputs(scenario) : scenario.verify;
}

/** Stable key of one scenario run, for example "recursion?n=4" or "foreach-loop". */
export function runKey(slug, values) {
  const parts = Object.entries(values).map(([k, v]) => `${k}=${v}`);
  return parts.length ? `${slug}?${parts.join('&')}` : slug;
}

/**
 * Validate one raw input value typed by a student. Returns the integer or an error message.
 * Only whole numbers inside the scenario's bounds are accepted.
 */
export function parseInput(spec, raw) {
  const text = String(raw).trim();
  if (!/^-?\d{1,6}$/.test(text)) return { ok: false, error: `Enter a whole number from ${spec.min} to ${spec.max}.` };
  const value = Number(text);
  if (value < spec.min || value > spec.max) return { ok: false, error: `${spec.name} must be from ${spec.min} to ${spec.max}.` };
  return { ok: true, value };
}

/** Encode text for a verification event line (backslash and newline escaped). */
export const encodeText = (s) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n');
