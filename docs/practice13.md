# Practice #13 — workflow evidence

## Issues
**#1 Improve feedback for duration > 120 min** — owner: Komekbay Symbat. Labels: bug, ux.
Current: `Duration must be at most 120 minutes.` (no hint how to fix).
Expected: `Duration is 121 minutes, which is 1 minute over the 120-minute limit. Choose an end time no later than 19:00.`
AC: message gives duration, excess, latest valid end (AC6); 120 accepted, 121 rejected (AC2); overlap/blocked unchanged (AC3, AC4); data unchanged (AC5).

**#2 Regression tests for 121 minutes** — owner: Malikova Saule. Labels: test.
AC: tests for 0/120/121 min, exact new message, overlap, blocked, adjacent, bookings unchanged; all tests pass.

## Test table (now = 08:00, room Lab 101)
| Case | Input | Expected | Observed |
|---|---|---|---|
| 0 min | 14:00–14:00 | unavailable | unavailable, "End time must be later than start time." |
| 120 min | 17:00–19:00 | available | available |
| 121 min | 17:00–19:01 | unavailable, new message | unavailable, "…1 minute over… no later than 19:00." |
| Overlap | 10:00–11:00 | unavailable | unavailable, overlaps Physics lab 09:00–10:30 |
| Blocked room | Lecture Hall A | unavailable | unavailable, "blocked: Projector repair" |
| Adjacent | 10:30–12:00 | available | available |
| Bookings unchanged | after checks | identical | identical |

Test run: 14 passed, 0 failed (see `docs/test-output.txt`; run with Node 22 using a minimal vitest-compatible runner; confirm with `npm test`).

## AI review log (Claude, Anthropic — Claude Opus 5.5, read-only on the PR diff)
| Perspective | Finding | Severity | Status |
|---|---|---|---|
| Security | Message only uses numbers and formatted times; no secrets in diff | — | Confirmed |
| Performance | One extra `toClock` call only when duration > 120 | — | Confirmed |
| Tests | First draft printed "1 minute(s)"; grammar fixed to "1 minute" / "N minutes" | Low | Confirmed, fixed |
| Tests | "Latest end time could pass 24:00" | Medium (claimed) | Unsupported — inputs are ≤ 23:59 and start+120 < end |
| Tests | UI not covered by tests | Low | Unverified — follow-up |

## Background-agent safeguards (Issue #2)
Branch `agent/issue-2-tests` only; may edit `src/lib/*.test.ts`; may run `npm ci`, `npm test`; isolated sandbox, 20 min, fictional data only.
Forbidden: secrets/.env, production, deploy, push/merge to main, self-approval. Must return branch, diff, test log, PR linked to #2.
Merge only after human approval + green tests; rollback with `git revert` in a new PR; if checks fail → PR stays open, marked NO MERGE.

## Reflection
Issues with acceptance criteria made "done" clear before coding. Running the tests and reviewing the diff caught an awkward message ("1 minute(s)") before merge. The AI review helped, but one AI claim was wrong when we checked the code, so every AI finding had to be verified. Branches and the no-self-approval rule kept main stable.
