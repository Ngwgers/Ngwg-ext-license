import spdxExpressionParse = require("spdx-expression-parse");
import spdxLicenseList = require("spdx-license-list/full");
import exceptionsData from "./exceptions.json";

export type LicenseInput = string | string[];

export type LicenseMetadata = {
  id: string;
  name: string;
  url: string | null;
  osiApproved: boolean;
  licenseText: string;
};

export type LicenseExceptionMetadata = {
  id: string;
  name: string;
  url: string | null;
  licenseText: string;
  seeAlso: string[];
  deprecated: boolean;
};

export type ParsedLicenseExpression = {
  expression: string;
  valid: boolean;
  known: boolean;
  ast?: ReturnType<typeof spdxExpressionParse>;
  licenses: string[];
  exceptions: string[];
  error?: string;
};

type SpdxLicense = {
  name: string;
  url?: string;
  osiApproved: boolean;
  licenseText: string;
};

const licenses = spdxLicenseList as Record<string, SpdxLicense>;
const exceptions = exceptionsData as Record<string, Omit<LicenseExceptionMetadata, "id">>;
const exceptionIds = new Set(Object.keys(exceptions));

function hasOwn(value: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function webUrl(value: unknown): string | null {
  return typeof value === "string" && /^https?:\/\//i.test(value) ? value : null;
}

function canonicalLicenseId(id: string, plus: boolean): string {
  const later = `${id}-or-later`;
  return plus && hasOwn(licenses, later) ? later : id;
}

function strings(input: unknown): string[] {
  const values = Array.isArray(input) ? input : [input];
  return values.flatMap((value) => {
    if (typeof value !== "string") return [];
    return value.split(",").map((part) => part.trim()).filter(Boolean);
  });
}

function collect(ast: any, ids: Set<string>, exceptions: Set<string>) {
  if (ast.license) {
    // spdx-expression-parse preserves the deprecated `GPL-2.0+` spelling as
    // `{ license: "GPL-2.0", plus: true }`. SPDX's canonical identifier is
    // `GPL-2.0-or-later`; use it for metadata lookup so "only" is not shown.
    ids.add(canonicalLicenseId(ast.license, ast.plus === true));
  }
  if (ast.exception) exceptions.add(ast.exception);
  if (ast.left) collect(ast.left, ids, exceptions);
  if (ast.right) collect(ast.right, ids, exceptions);
}

/** Parse one or more SPDX expressions and collect the referenced identifiers. */
export function parseLicenses(input: LicenseInput | unknown): ParsedLicenseExpression[] {
  return strings(input).map((expression) => {
    try {
      const ast = spdxExpressionParse(expression);
      const ids = new Set<string>();
      const exceptions = new Set<string>();
      collect(ast, ids, exceptions);
      const unknown = [...ids].filter((id) => !licenses[id]);
      const unknownExceptions = [...exceptions].filter((id) => !exceptionIds.has(id));
      if (unknown.length || unknownExceptions.length) {
        return {
          expression,
          valid: true,
          known: false,
          ast,
          licenses: [...ids],
          exceptions: [...exceptions],
          error: [
            unknown.length ? `Unknown SPDX license identifier: ${unknown.join(", ")}` : "",
            unknownExceptions.length ? `Unknown SPDX exception identifier: ${unknownExceptions.join(", ")}` : "",
          ].filter(Boolean).join("; "),
        };
      }
      return { expression, valid: true, known: true, ast, licenses: [...ids], exceptions: [...exceptions] };
    } catch (error) {
      return {
        expression,
        valid: false,
        known: false,
        licenses: [],
        exceptions: [],
        error: error instanceof Error ? error.message : String(error),
      };
    }
  });
}

/** Return known SPDX metadata for an exact license identifier. */
export function licenseInfo(input: unknown): LicenseMetadata | null {
  if (typeof input !== "string") return null;
  const id = input.trim();
  if (!hasOwn(licenses, id)) return null;
  const license = licenses[id];
  return {
    id,
    name: license.name,
    url: webUrl(license.url),
    osiApproved: license.osiApproved,
    licenseText: license.licenseText,
  };
}

/** Return the full SPDX text for one exact license identifier. */
export function licenseText(input: unknown): string | null {
  return licenseInfo(input)?.licenseText ?? null;
}

/** Return the SPDX reference URL for one exact license identifier. */
export function licenseUrl(input: unknown): string | null {
  return licenseInfo(input)?.url ?? null;
}

/** Parse expressions and return metadata for every recognized license ID. */
export function licenseDetails(input: LicenseInput | unknown): LicenseMetadata[] {
  const ids = new Set(parseLicenses(input).flatMap((result) => result.licenses));
  return [...ids].flatMap((id) => {
    const info = licenseInfo(id);
    return info ? [info] : [];
  });
}

/** Return metadata for one exact SPDX license exception identifier. */
export function licenseExceptionInfo(input: unknown): LicenseExceptionMetadata | null {
  if (typeof input !== "string") return null;
  const id = input.trim();
  if (!hasOwn(exceptions, id)) return null;
  const exception = exceptions[id];
  return {
    id,
    name: exception.name,
    url: webUrl(exception.url),
    licenseText: exception.licenseText,
    seeAlso: [...exception.seeAlso],
    deprecated: exception.deprecated,
  };
}

/** Return the full SPDX text for one exact license exception identifier. */
export function licenseExceptionText(input: unknown): string | null {
  return licenseExceptionInfo(input)?.licenseText ?? null;
}

/** Return the SPDX reference URL for one exact license exception identifier. */
export function licenseExceptionUrl(input: unknown): string | null {
  return licenseExceptionInfo(input)?.url ?? null;
}

/** Return metadata for every known exception referenced by expressions. */
export function licenseExceptionDetails(input: LicenseInput | unknown): LicenseExceptionMetadata[] {
  const ids = new Set(parseLicenses(input).flatMap((result) => result.exceptions));
  return [...ids].flatMap((id) => {
    const info = licenseExceptionInfo(id);
    return info ? [info] : [];
  });
}

const helper = {
  name: "license",
  version: "1.0.0",
  helpers: {
    licenseParse: parseLicenses,
    licenseInfo,
    licenseText,
    licenseUrl,
    licenseDetails,
    licenseExceptionInfo,
    licenseExceptionText,
    licenseExceptionUrl,
    licenseExceptionDetails,
  },
};

export default { helpers: [helper] };
