# Ngwg License

Ngwg License provides SPDX license expression, license metadata, and license exception helpers to themes and other plugins. It uses the SPDX license list distributed by `spdx-license-list`, the SPDX expression grammar from `spdx-expression-parse`, and an SPDX license exception data snapshot.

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
| `h.licenseParse(value)` | One result per expression, with syntax validity, whether all IDs have bundled metadata, parser AST, license IDs, exception IDs, and diagnostic errors |
| `h.licenseInfo(id)` | Full name, web URL, OSI status, and full text for one exact known SPDX identifier; otherwise `null` |
| `h.licenseText(id)` | Full SPDX text for one exact known identifier; otherwise `null` |
| `h.licenseUrl(id)` | HTTPS or HTTP reference URL for one exact known identifier; non-web and missing URLs return `null` |
| `h.licenseDetails(value)` | Deduplicated metadata entries for known license IDs found in one or more expressions |
| `h.licenseExceptionInfo(id)` | Name, SPDX page URL, reference links, deprecation status, and full text for one exception identifier; otherwise `null` |
| `h.licenseExceptionText(id)` | Full SPDX exception text for one exact known exception identifier; otherwise `null` |
| `h.licenseExceptionUrl(id)` | SPDX page URL for one exact known exception identifier; otherwise `null` |
| `h.licenseExceptionDetails(value)` | Deduplicated metadata entries for exceptions used by one or more expressions |

`value` may be a string or an array of strings. A string may contain a comma separated list of expressions. Each expression is parsed independently. SPDX operators (`AND`, `OR`, and `WITH`) are preserved in the original expression and represented in the returned AST. `valid` reports grammar validity; `known` reports whether every referenced license and exception has bundled metadata. Standard custom references such as `LicenseRef-*` can therefore be valid while `known` is `false`.

The deprecated SPDX `+` spelling is normalized only when the license list contains the corresponding `-or-later` identifier. For example, `GPL-2.0+` resolves to `GPL-2.0-or-later`; `CC-BY-4.0+` keeps `CC-BY-4.0` because SPDX has no separate `CC-BY-4.0-or-later` identifier.

```ejs
<% const results = h.licenseParse(page.meta.license) %>
<% for (const result of results) { %>
  <% if (result.valid) { %>
    <%= result.expression %>
    <% for (const license of h.licenseDetails(result.expression)) { %>
      <a href="<%= license.url %>"><%= license.name %></a>
    <% } %>
    <% for (const exception of h.licenseExceptionDetails(result.expression)) { %>
      <a href="<%= exception.url %>"><%= exception.name %></a>
    <% } %>
  <% } %>
<% } %>
```

License and exception text is returned as plain text. Escape it for the output context when inserting it into HTML. SPDX template placeholders such as `<year>` and `<copyright holders>` remain unchanged because their values depend on the work.

## License

[GPL-3.0](LICENSE)
