# My agent team project

This folder holds one app and the AI agent team that builds it.

## People and roles
- The human (me) owns the product. Only the human approves plans, merges and releases.
- `product-lead` is the only agent that talks with the human. It plans with Matt Pocock's skills and hands work to the other agents.
- Other agents (developer, qa, reviewer, devops) work on one ticket at a time and report back to `product-lead`.

## Language
- Talk with the human in the language the human writes in (Russian or Armenian).
- Write code, file names, commit messages and agent files in English.
- Explain technical words the first time you use them. The human is not a programmer.

## Where things live
- `docs/idea.md`: the human's app idea (input, written by the human).
- `CONTEXT.md`: the shared glossary of the app (made by /grill-with-docs).
- `docs/adr/`: decisions and why we made them.
- `.scratch/`: specs and tickets while we have no GitHub (from lesson 3: GitHub Issues).
- `.claude/agents/`: one file per agent. `.claude/agent-memory/`: each agent's own notes.

## Rules for every agent
- Work only inside this folder.
- Never read, print or copy secrets (`.env` files, keys, tokens, passwords).
- Small steps. After each step, say what changed and what is next.
- If a task is unclear, stop instead of guessing. `product-lead` asks the human; all other agents ask `product-lead`.

## Agent skills

### Issue tracker

Specs and tickets are local markdown files in `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels, unchanged. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `CONTEXT.md` and `docs/adr/` at the root. See `docs/agents/domain.md`.
