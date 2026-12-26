# Ngwg License

Ngwg License 向主题和其他插件提供 SPDX 许可证表达式、许可证元数据和例外条款 helpers。它使用 `spdx-license-list` 分发的 SPDX 许可证清单、`spdx-expression-parse` 提供的 SPDX 表达式语法，以及 SPDX 许可证例外数据快照。

## 启用

```yaml
plugins:
  license:
    url: https://github.com/Ngwgers/Ngwg-ext-license
```

可以在页面元数据中保存 SPDX 标识符或表达式，例如：

```yaml
license: CC-BY-4.0
```

## Helpers

| Helper | 返回值 |
| --- | --- |
| `h.licenseParse(value)` | 每个表达式一项，包含语法有效性、是否所有 ID 都有内置元数据、解析 AST、许可证 ID、例外 ID 和诊断错误 |
| `h.licenseInfo(id)` | 单个已知 SPDX ID 的全名、网页 URL、OSI 状态和完整文本；未知 ID 返回 `null` |
| `h.licenseText(id)` | 单个已知 ID 对应的 SPDX 全文；未知 ID 返回 `null` |
| `h.licenseUrl(id)` | 单个已知 ID 的 HTTP(S) 参考 URL；缺少 URL 或非网页 URL 时返回 `null` |
| `h.licenseDetails(value)` | 从一个或多个表达式提取已知许可证 ID，并返回去重后的元数据 |
| `h.licenseExceptionInfo(id)` | 单个例外 ID 的名称、SPDX 页面 URL、参考链接、弃用状态和全文；未知 ID 返回 `null` |
| `h.licenseExceptionText(id)` | 单个已知例外 ID 的 SPDX 全文；未知 ID 返回 `null` |
| `h.licenseExceptionUrl(id)` | 单个已知例外 ID 的 SPDX 页面 URL；未知 ID 返回 `null` |
| `h.licenseExceptionDetails(value)` | 从一个或多个表达式提取例外条款，并返回去重后的元数据 |

`value` 可以是字符串数组或字符串。字符串可用逗号分隔多个表达式，每个表达式独立解析。SPDX 的 `AND`、`OR` 和 `WITH` 运算符会保留在原始表达式中，并呈现在返回的 AST 中。`valid` 表示语法有效，`known` 表示所有引用的许可证和例外 ID 都有内置元数据。因此标准的 `LicenseRef-*` 自定义引用可以是有效表达式，但 `known` 为 `false`。

SPDX 已弃用的 `+` 写法只在许可证清单存在对应的 `-or-later` ID 时规范化。例如 `GPL-2.0+` 会解析为 `GPL-2.0-or-later`；`CC-BY-4.0+` 保留为 `CC-BY-4.0`，因为 SPDX 没有独立的 `CC-BY-4.0-or-later` ID。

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

许可证和例外条款全文以纯文本返回。将其插入 HTML 时，应按输出上下文进行转义。`<year>`、`<copyright holders>` 等 SPDX 模板占位符由插件原样保留，因为具体值取决于作品内容。

## 许可

[GPL-3.0](LICENSE)
