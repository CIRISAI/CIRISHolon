# Step 2: Read

What was already found that led to this study. Each repository has its own tables, with columns that fit it. There is no
shared schema yet.

| Repository | Findings | Tables | How the columns were chosen |
|---|---|---|---|
| CIRISOntology | 239 | `ontology.csv`, and its links, stance and defects | `ontology_SCHEMA.md` |
| RATCHET | 172 | `ratchet.csv`, and its links, corrections and carried results | `ratchet_SCHEMA.md` |
| CIRISAgent | 129 | `agent.csv`, and its links and releases | `agent_SCHEMA.md` |
| CIRISHolon | 89 misfits, 153 occurrences | `holon_misfits.csv`, `holon_occurrences.csv`, `holon_misfit_links.csv` | `holon_SCHEMA.md` |

CIRISHolon's own results are not in a table yet.

AI agents made these tables on 2026-12-16. Scripts checked that every source line exists. Only a sample of rows was read
against its source, so check a row before relying on it.
