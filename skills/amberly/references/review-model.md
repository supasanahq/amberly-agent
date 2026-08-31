# Amberly review model

Amberly reviews one exact pull-request revision. `baseSha` and `headSha` are part of the result. A newer commit creates a different review; a superseded review is history, not the current answer.

## Final Action

- `nothing_extra`: Amberly found no reason to add work beyond the team's normal review path. This is not a guarantee of safety.
- `attention_required`: named evidence warrants focused human attention before proceeding.
- `hold`: do not proceed until the named uncertainty or production-risk evidence is resolved.

`why`, `namedGaps`, and `whoShouldLook` explain the Action. Agent reports and tool calls are supporting evidence, not separate final decisions.

## Evidence rules

- Prefer exact code/service links and persisted evidence over report prose.
- Keep missing evidence visible. Do not fill a named gap with an assumption.
- Repository or file overlap is correlation. Call it a collision or conflict only when the dossier contains explicit incompatibility evidence.
- `actionableFindings` are durable API finding records used for dispositions. The final decision's `findings` and optional `presentation` explain what Amberly selected for that exact review.
- A successful local check, hosted CI run, deployment, and production behavior are different facts. State which one the dossier proves.
