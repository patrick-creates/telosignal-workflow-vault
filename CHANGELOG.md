# Changelog

All notable changes to this project are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Workflow **Quote and Invoice Follow-up** (`workflows/sales-follow-up/`, Creator Hub #22462): weekday follow-ups for open quotes and unpaid invoices from a Google Sheet via Gmail, stage saved in the sheet, daily summary with call list. New category `sales-follow-up`.
- Dependabot version updates for GitHub Actions, monthly and grouped.
- Invoice Processor tests (`tests/`): nine CSV cases run through the workflow's Code nodes with `node --test`, also in CI (`.github/workflows/tests.yml`).

### Removed
- Hormozi MCP expert (`mcps/hormozi-mcp/`), its README section and the Pylint workflow that only covered it; CodeQL now scans Actions only.
- Expert-veto review and MCP instructions from `CLAUDE.md`.

### Changed
- README template for workflows moved from `CLAUDE.md` to `docs/workflow-readme.md`, wording unchanged.
- CodeQL workflow: `actions/checkout` v4 -> v7 (Node 24).
- Workflow READMEs state the n8n version they were tested on (2.x) instead of unchecked minimum versions.
- README leads with the Guardrails benchmark; marketing paragraphs replaced by a plain description of the four README questions and where workflow ideas come from.
- Workflow table and each workflow README link to its own Creator Hub page.
- Value lines in the workflow READMEs no longer make unmeasured claims (e.g. "80 %").

### Fixed
- Invoice Processor **Merge Results** reported `invoice_count: 1` for every batch and dropped the first email confirmation (#3). `invoices` is now the array of stored invoice rows (was a single email object), `email_notifications` holds one entry per invoice.
- Batch Enrichment README listed an Error Trigger and Error Logger that the workflow does not contain; the node table now matches `workflow.json`.
- Invoice Processor README said it sends email notifications; it prepares them, sending is not part of the workflow.
- Removed leftover screenshot placeholder comments.

## [1.0.0] – 2026-10-25

First tagged release.

### Added
- Workflow **Google Sheets Batch Enrichment** (`workflows/data-enrichment/`): rate-limited batch enrichment of sheet rows via a REST API.
- Workflow **Smart Sales Invoice Processor** (`workflows/data-processing/`): CSV upload → validated, enriched invoices in n8n Data tables, with 200/400/409 JSON responses.
- Workflow **Benchmark Content Safety Guardrails** (`workflows/ai-safety/`): 36 test prompts through the n8n Guardrails node, confusion matrix and precision/recall/F1 report by email.
- Per-workflow README following the 4-element formula (Metric, Pattern, Principle, Question) with canvas screenshot.
- **Hormozi MCP Expert** (`mcps/hormozi-mcp/`): MCP server (Streamable HTTP, Vercel) with `analyze_vault_workflow` and `test_server` tools.
- CI: Pylint (Python 3.10–3.12) and CodeQL.
- Issue templates.

### Fixed
- Docs: MCP endpoint is `/mcp` (Streamable HTTP), not `/sse`; Hormozi expert uses an OpenRouter key and needs all four env vars; corrected `analyze_vault_workflow` example path.
