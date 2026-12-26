# Plugin structure

`src/index.ts` exports one `ngwg-helper-v1` unit. It parses SPDX expressions, validates referenced license IDs against `spdx-license-list`, and exposes metadata and full-text lookups. Expression parsing and metadata lookup remain separate: compound expressions are returned as ASTs, while full-text lookup accepts one exact license identifier. The plugin has no Core changes, build hooks, or output artifacts.
