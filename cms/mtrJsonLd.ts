/**
 * JSON-LD (schema.org structured data) from the MtrExperience "Page Schema" field, ready to put in
 * <script type="application/ld+json">.
 *
 * The field is a CMS `json` property, so what comes back is whatever was saved:
 *   - the GEO Schema Builder agent saves an ARRAY OF STRINGS, each string being one escaped JSON-LD object;
 *   - an editor may paste a single object, or an array of objects;
 *   - a whole JSON document may also arrive as one string.
 * All of these are accepted. Anything that is not a JSON-LD object (invalid JSON, plain text, numbers) is skipped,
 * so a typo in the CMS never breaks the page: the page just has no schema.
 *
 * Plain .ts on purpose (not .tsx): the CMS CLI only scans cms/**\/*.tsx for content types.
 */

export type JsonLdObject = Record<string, unknown>;

const MAX_DEPTH = 5; // string -> parsed array -> string -> parsed object: stops runaway nesting
const MAX_SCRIPTS = 10; // one page never needs more

const isObject = (v: unknown): v is JsonLdObject => typeof v === 'object' && v !== null && !Array.isArray(v);

function collect(value: unknown, out: JsonLdObject[], depth: number): void {
  if (value === null || value === undefined || depth > MAX_DEPTH) return;
  if (typeof value === 'string') {
    const text = value.trim();
    if (!text) return;
    try {
      collect(JSON.parse(text), out, depth + 1);
    } catch {
      /* not JSON: skip */
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const entry of value) collect(entry, out, depth + 1);
    return;
  }
  // A JSON-LD node has an @type, or is a @graph of them.
  if (isObject(value) && ('@type' in value || '@graph' in value)) out.push(value);
}

/** The JSON-LD objects found in a saved field value, each with an @context (schema.org when it has none). */
export function parseJsonLd(value: unknown): JsonLdObject[] {
  const found: JsonLdObject[] = [];
  collect(value, found, 0);
  return found.slice(0, MAX_SCRIPTS).map((o) => ({ '@context': 'https://schema.org', ...o }));
}

/**
 * One serialized string per JSON-LD object, safe to put inside a <script> element: "<" is written as \u003c (so no
 * value can close the script tag or open a comment), and the two line separators JavaScript treats as newlines are
 * escaped too. The result is still valid JSON with the same meaning.
 */
export function serializeJsonLd(doc: JsonLdObject): string {
  return JSON.stringify(doc).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

export function jsonLdScripts(value: unknown): string[] {
  return parseJsonLd(value).map(serializeJsonLd);
}
