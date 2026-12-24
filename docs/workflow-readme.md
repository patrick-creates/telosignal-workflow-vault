# README.md — Required Sections

Every `README.md` must follow the 4-element formula in this exact order:

#### 1. Header

```markdown
# <Workflow Name>

> Published on [n8n Creator Hub](<url>) · [TeloSignal](https://telosignal.com)

![tested on n8n <version>](https://img.shields.io/badge/tested-n8n%20<version>-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue.svg)

> <Value line — one sentence: what concrete outcome does this deliver and for whom? No unmeasured numbers.>

## What this workflow does

[2–3 sentences. Plain language. What it does, what triggers it, what it produces.]
```

Replace `<version>` with the n8n version you actually tested on (e.g. `2.x`). Add a minimum-version badge only when a node requires it and you checked it.

#### 1b. Workflow Overview

```markdown
## Workflow Overview

![Workflow canvas](./screenshot.png)
```

Static screenshot of the n8n canvas. File must be named `screenshot.png` and placed in the workflow folder. If not yet captured: `<!-- screenshot.png — export canvas from n8n UI and place in this folder -->`.

#### 2. Metric

```markdown
## Metric

[The quantifiable success measure. What number moves when this works correctly?
Examples: "Rows enriched per run without rate-limit errors", "Invoices created per CSV upload",
"Accuracy score across N test cases".]
```

#### 3. Pattern

```markdown
## Pattern

[The architectural pattern name + one-sentence description of the data flow.
Examples: "Rate-limited batch loop", "ETL + validation pipeline", "Benchmark harness".]
```

#### 4. Principle

```markdown
## Principle

[The underlying engineering or business reasoning. Why this pattern was chosen.
What failure mode it prevents. What tradeoff it accepts.]
```

#### 5. Question

```markdown
## Question

[One open-ended question that helps the user extend or apply the workflow to their context.
This is the use-case exploration prompt.]
```

#### 5b. Prerequisites (Required)

```markdown
## Prerequisites

| Requirement | Detail |
|---|---|
| n8n version | tested on x.x (add a minimum only when verified) |
| Credentials | List each required credential type |
| n8n features | Data tables / Community nodes / LangChain (delete as appropriate) |
```

If no external credentials needed: state "No external credentials required — fully native n8n."

#### 6. Setup (Required)

A numbered setup section. Must include: import instructions, credential configuration steps, any variables that need to be changed, and a test command or method.

#### 7. Nodes Used (Required)

A markdown table with columns `Node` and `Purpose`. Every non-trivial node must be listed.

#### 8. Related (Required)

```markdown
## Related

- [Workflow Name](../sibling-folder/) — one-line description
- [n8n docs: Node Name](https://docs.n8n.io/...) — what it covers
```

Minimum: 1 internal vault link + 1 external n8n docs link.
