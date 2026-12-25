# Storyboard

```json
{"style": "review", "format": "16:9", "lang": "vi", "audience": "team", "handle": "", "name": "", "confirmed": false,
 "series": ["north"], "seriesLabels": {}, "publicOk": [], "scenes": []}
```

- `audience`: `private`, `team` or `public`. With `public`, internal entries are rejected unless their id is in `publicOk`, which records that the user agreed to that specific item.
- `series`: up to three things compared by colour (repos, regions, products). Omit to use all in the ledger; `[]` for none.
- `lang`: `vi` or `en`. Sets number and date formats.

Every scene has `type` and `seconds`. Use even seconds so cuts land on the beat. A metric is an id, or `{"metric": "id", "label": "own label"}`. Free text can include a ledger value as `{metric.id}`.

| `type` | Fields | Use for |
|---|---|---|
| `title` | `headline`, `subtitle`, `stats` | Opening a review |
| `terminal` | `prompt`, `busy`, `steps[{cmd, series, out[]}]`, `answer{metric, text}`, `window` | Opening a developer showcase. `out` mixes text and metrics |
| `chat` | `messages[{from: "me" or "them", text}]` | A short exchange, any style |
| `activity` | `metric` | A year of daily activity. Needs `activity` data in the ledger |
| `timeline` | `headline`, `series`, `stats`, `items[{ref, title, meta}]` | Milestones in order |
| `bars` | `headline`, `series`, `stats`, `items[metric]`, `note` | Comparing up to six values with one unit |
| `checklist` | `headline`, `series`, `stats`, `items[{ref, title}]`, `done` | A project finished in steps |
| `checklist` with `"plan": true` items | same | Next year's goals: numbered, never ticked |
| `impact` | `headline`, `metric`, `before`, `note` | One outcome. The strongest scene there is |
| `quote` | `ref`, `who` | Someone else's words, with consent |
| `outro` | `headline`, `stats` | Closing with up to three numbers |

`title` on an item rewords a ledger title for viewers. Keep the meaning; do not upgrade it.

### Review only

| `type` | Fields | Use for |
|---|---|---|
| `title` | also `trend`, `stats` | Cover drawn on a ledger trend |
| `goals` | `headline`, `items[{metric, target, lower}]` | Up to four targets, met or not. `lower: true` when less is better |
| `trend` | `headline`, `trend`, `notes[{at: "2026-06", text}]`, `note` | Actual against target over time |
| `compare` | `headline`, `metric`, `before`, `beforeLabel`, `afterLabel`, `note` | Before and after. Say in `note` that both are counted the same way |
| `lesson` | `headline`, `items[{was, now}]` | Up to three things that went wrong and what changed |

A trend lives in the ledger: `"trends": {"id": {"label", "suffix", "decimals", "source", "visibility", "points": [["2026-01", 0.5]], "target": [["2026-01", 0.9]]}}`.

### Social only, 9:16

| `type` | Fields | Use for |
|---|---|---|
| `hook` | `lines[{text, emoji}]` | Opening. Words land one by one; `*word*` is highlighted |
| `receipts` | `items[{ref, title, emoji}]` | Up to nine month cards, proof in quick fire |
| `bill` | `headline`, `items[metric]`, `total`, `foot` | The year as a shop receipt. `total` is the punchline |
| `aura` | `headline`, `unit`, `items[{text, points}]` | Joke points, up and down |
| `card` | `kicker`, `headline`, `emoji`, `rarity`, `stats` | Collectible card, the screenshot moment |
| `cta` | `headline`, `emoji` | Closing question |

**Limits:** headline 44 characters, item title 36 wide or 30 vertical, stat label 24, note 90, quote 160, seven items, three stats.

**Writing.** A headline states the finding, not the topic: "Quý sau cao hơn quý trước", not "Doanh thu theo quý". It must be true of the chart beside it.

**Pacing.** Six to eight seconds for a scene with items, four to six for one number. Hold the last item for at least a second and a half.

If no scene type fits, add a component to `src/scenes.tsx`. Take all timing from `cues()` so the sound follows, all colour from the theme, and draw from `useCurrentFrame()` alone: each frame is rendered on its own, so timers, CSS transitions and real randomness will not work.
