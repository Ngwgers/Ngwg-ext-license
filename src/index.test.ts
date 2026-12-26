import { expect, test } from "bun:test";
import {
  licenseDetails,
  licenseExceptionDetails,
  licenseExceptionInfo,
  licenseExceptionText,
  licenseExceptionUrl,
  licenseInfo,
  licenseText,
  licenseUrl,
  parseLicenses,
} from "./index.ts";

test("parses SPDX expressions and collects license and exception IDs", () => {
  expect(parseLicenses("MIT OR GPL-2.0-only WITH Classpath-exception-2.0")).toMatchObject([
    {
      expression: "MIT OR GPL-2.0-only WITH Classpath-exception-2.0",
      valid: true,
      licenses: ["MIT", "GPL-2.0-only"],
      exceptions: ["Classpath-exception-2.0"],
    },
  ]);
});

test("keeps array entries independent and reports invalid identifiers", () => {
  expect(parseLicenses(["MIT", "LicenseRef-custom", "not an expression"])).toMatchObject([
    { valid: true, known: true, licenses: ["MIT"] },
    { valid: true, known: false, licenses: ["LicenseRef-custom"], error: "Unknown SPDX license identifier: LicenseRef-custom" },
    { valid: false, known: false, licenses: [], error: expect.any(String) },
  ]);
});

test("returns metadata and full text only for exact known IDs", () => {
  expect(licenseInfo("MIT")).toMatchObject({ id: "MIT", name: "MIT License", osiApproved: true });
  expect(licenseUrl("MIT")).toContain("mit");
  expect(licenseText("MIT")).toContain("Permission is hereby granted");
  expect(licenseText("MIT OR Apache-2.0")).toBeNull();
  expect(licenseInfo("unknown")).toBeNull();
  expect(licenseInfo("constructor")).toBeNull();
  expect(licenseInfo("toString")).toBeNull();
  expect(licenseInfo("ALGLIB-Documentation")?.url).toBeNull();
  expect(licenseInfo("Zeeff")?.url).toBeNull();
});

test("normalizes the deprecated plus suffix to the SPDX or-later ID", () => {
  expect(parseLicenses("GPL-2.0+")).toMatchObject([
    { valid: true, known: true, licenses: ["GPL-2.0-or-later"] },
  ]);
  expect(licenseDetails("GPL-2.0+")).toMatchObject([
    { id: "GPL-2.0-or-later", name: "GNU General Public License v2.0 or later" },
  ]);
  expect(parseLicenses("CC-BY-4.0+")).toMatchObject([
    { valid: true, known: true, licenses: ["CC-BY-4.0"] },
  ]);
  expect(parseLicenses("Apache-2.0+")).toMatchObject([
    { valid: true, known: true, licenses: ["Apache-2.0"] },
  ]);
});

test("returns SPDX exception metadata and full text", () => {
  expect(licenseExceptionInfo("Classpath-exception-2.0")).toMatchObject({
    id: "Classpath-exception-2.0",
    name: "Classpath exception 2.0",
    url: "https://spdx.org/licenses/Classpath-exception-2.0.html",
  });
  expect(licenseExceptionUrl("Classpath-exception-2.0")).toContain("Classpath-exception-2.0");
  expect(licenseExceptionText("Classpath-exception-2.0")).toContain("independent modules");
  expect(licenseExceptionDetails("GPL-2.0-only WITH Classpath-exception-2.0")).toHaveLength(1);
  expect(licenseExceptionInfo("unknown-exception")).toBeNull();
});

test("returns deduplicated metadata from expression arrays", () => {
  expect(licenseDetails(["MIT OR Apache-2.0", "MIT"] ).map(({ id }) => id)).toEqual(["MIT", "Apache-2.0"]);
});
