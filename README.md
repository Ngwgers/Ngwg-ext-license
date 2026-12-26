# Ngwg License

Ngwg License provides SPDX license expression and metadata helpers to themes and other plugins. It uses the SPDX license list distributed by `spdx-license-list` and the SPDX expression grammar from `spdx-expression-parse`.

## Enable

```yaml
plugins:
  license:
    url: https://github.com/Ngwgers/Ngwg-ext-license
```

Store an SPDX identifier or expression in page metadata, for example:

```yaml
license: CC-BY-4.0
```

## Helpers

| Helper | Result |
| --- | --- |
| `h.licenseParse(value)` | One result per expression, with syntax validity, whether all IDs are in the bundled SPDX list, parser AST, license IDs, exception IDs, and diagnostic errors |
| `h.licenseInfo(id)` | Full name, URL, OSI status, and full text for one exact known SPDX identifier; otherwise `null` |
| `h.licenseText(id)` | Full SPDX text for one exact known identifier; otherwise `null` |
| `h.licenseUrl(id)` | Reference URL for one exact known identifier; otherwise `null` |
| `h.licenseDetails(value)` | Deduplicated metadata entries for known license IDs found in one or more expressions |

`value` may be a string or an array of strings. A string may contain a comma separated list of expressions. Each expression is parsed independently, so one invalid entry does not hide valid entries next to it. SPDX operators (`AND`, `OR`, and `WITH`) are preserved in the original expression and represented in the returned AST. `valid` reports grammar validity; `known` reports whether every license and exception ID has bundled metadata. Standard custom references such as `LicenseRef-*` can therefore be valid while `known` is `false`. Full text helpers accept a single license identifier, not a compound expression.

```ejs
<% const results = h.licenseParse(page.meta.license) %>
<% for (const result of results) { %>
  <% if (result.valid) { %>
    <%= result.expression %>
    <% for (const license of h.licenseDetails(result.expression)) { %>
      <a href="<%= license.url %>"><%= license.name %></a>
    <% } %>
  <% } %>
<% } %>
```

SPDX license text is returned as plain text. Escape it for the output context when inserting it into HTML. License text contains SPDX template placeholders such as `<year>` and `<copyright holders>`; the plugin leaves them unchanged because those values are content-specific.

## License

[GPL-3.0](LICENSE)
