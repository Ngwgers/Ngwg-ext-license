# Ngwg License

Ngwg License 向主题和其他插件提供 SPDX 许可证表达式与元数据 helpers。它使用 `spdx-license-list` 分发的 SPDX 许可证清单，以及 `spdx-expression-parse` 提供的 SPDX 表达式语法。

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
| `h.licenseParse(value)` | 每个表达式一项，包含语法有效性、是否所有 ID 都在内置 SPDX 清单中、解析 AST、许可证 ID、例外 ID 和诊断错误 |
| `h.licenseInfo(id)` | 单个已知 SPDX ID 的全名、URL、OSI 状态和完整文本；未知 ID 返回 `null` |
| `h.licenseText(id)` | 单个已知 ID 对应的 SPDX 全文；未知 ID 返回 `null` |
| `h.licenseUrl(id)` | 单个已知 ID 的参考 URL；未知 ID 返回 `null` |
| `h.licenseDetails(value)` | 从一个或多个表达式提取已知许可证 ID，并返回去重后的元数据 |

`value` 可以是字符串数组或字符串。字符串可用逗号分隔多个表达式。每个表达式独立解析，单项无效不会隐藏其他有效项。SPDX 的 `AND`、`OR` 和 `WITH` 运算符会保留在原始表达式中，并呈现在返回的 AST 中。`valid` 表示语法有效，`known` 表示所有许可证和例外 ID 都有内置元数据。因此标准的 `LicenseRef-*` 自定义引用可以是有效表达式，但 `known` 为 `false`。全文 helper 接受单个许可证 ID，不接受复合表达式。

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

SPDX 许可证全文以纯文本返回。将其插入 HTML 时，应按输出上下文进行转义。文本中的 `<year>`、`<copyright holders>` 等 SPDX 模板占位符由插件原样保留，因为具体值取决于作品内容。

## 许可

[GPL-3.0](LICENSE)
