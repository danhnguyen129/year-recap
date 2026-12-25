# Sources

What each source is good for, and how it misleads. For connecting, sign-in, Excel files, exports and first queries, see `connect.md`.

First settle identity: the same person can have a different handle, email or display name in every tool, and sometimes two accounts. Confirm them once.

| Source | Good for | Watch out for |
|---|---|---|
| GitHub (`scripts/github.mjs`) | Commits, merged PRs, reviews, launch dates | Handled: merge commits, copied history, merged PRs missed by `--state merged`. Reported as warnings: bundled PRs, huge generated diffs, co-authored commits. Default branch only |
| Jira, Linear, Asana | Delivered work, goals, epics | "Assignee" is often whoever closed it. Reopened and bulk-closed tickets inflate counts. Prefer epics with a result |
| Slack | Praise, launches announced, incident help | Private messages and quotes need the author's consent. Search returns a sample, so never use it for totals |
| Google Calendar | Meetings, interviews, 1:1s | Declined, cancelled and all-day events. Event titles can be confidential |
| Drive, Docs, Notion, Confluence | Specs, decisions, goals from the start of the year, last year's review | Being an editor is not being the author |
| Excel, CSV, Sheets | Targets and actuals the team already trusts | Ask which tab is official. Total rows, hidden rows and `1.200` read as 1.2 |
| CRM (HubSpot and similar) | Deals, revenue, win rate | Fix the definition first: signed or paid, new or renewal, owner now or at closing |
| BigQuery, analytics | Outcomes of launched work | Agree on the metric definition with whoever owns it. Check cost before large scans |
| Figma | Shipped designs, library adoption | File edits are activity, not output |
| Meetings, transcripts | Decisions and commitments | Consent, and quotes out of context |
| The user | Mentoring, judgement calls, crises, context | Mark the source as the user's own account |

## Rules that hold for every source
- Read only. Collecting evidence must not post, edit, react or send invitations.
- Collect the narrowest slice that answers the question, for this person only: ids, dates and amounts first, full text only for items the user picks.
- Keep the ledger on the user's machine. It is git-ignored because it holds internal titles.
- Quote people only with consent, recorded as `"consent": "who agreed, when"` on the ledger item. The build requires it.
- When two sources disagree, show the user both. Do not pick the bigger one.
- Do not add up counts from different tools: a ticket, its PR and its launch post are one piece of work.
