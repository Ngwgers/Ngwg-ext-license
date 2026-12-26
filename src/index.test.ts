import { expect, test } from "bun:test";
import { licenseDetails, licenseInfo, licenseText, licenseUrl, parseLicenses } from "./index.ts";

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
});

test("normalizes the deprecated plus suffix to the SPDX or-later ID", () => {
  expect(parseLicenses("GPL-2.0+")).toMatchObject([
    { valid: true, known: true, licenses: ["GPL-2.0-or-later"] },
  ]);
  expect(licenseDetails("GPL-2.0+")).toMatchObject([
    { id: "GPL-2.0-or-later", name: "GNU General Public License v2.0 or later" },
  ]);
});

test("returns deduplicated metadata from expression arrays", () => {
  expect(licenseDetails(["MIT OR Apache-2.0", "MIT"] ).map(({ id }) => id)).toEqual(["MIT", "Apache-2.0"]);
});
