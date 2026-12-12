# Prompt 3.1 — implementation gap audit

Source requirements: [approved M00 digest](../../QUALITATIVE_REQUIREMENTS.md). Source baseline: main 0abf419. Completion remains M05 scope; M01 makes no feature changes.

| Requirement | Verified implementation | Remaining gap |
| --- | --- | --- |
| Q0 original wording/classification | sourceWording/sameSource, imported project items, four classifications, rationale/evidence/scope and method validation; stale revision rejected | Per-item formal approval/proposed-method links and complete intake quality are not enforced; human research judgment remains essential |
| Q0 versions | approved setup opens a new version; generic record/state saves cannot silently replace qualitativeSetup | approvedAt exists; actor identity and a complete research decision audit contract are absent |
| Q1 source inventory/consent | pseudonymous participant code, date/language, consentConfirmedAt, original sourceText; text length/segment caps | No recording inventory/duration/processing pipeline, consent-policy model or automatic audio transcription evidenced |
| Q1 text/uncertainty | line-based stable segment IDs, review flags for supported uncertainty markers, original source retained | Speakers/timestamps/translation links are not structured fields; line breaks do not establish meaningful analytic units |
| Q1 versions/private reads | draft/approved current/history, expectedRevision conflicts, old version retrieval; transcript text omitted from generic state | Only draft/approved status model; no in_review/rejected/needs_revalidation graph, researcher ID or global dependency propagation |
| Stage readiness | UI/read service computes coding readiness from current approved setup and approved transcript; tests prove setup can be stale/not ready | Import and transcript approval can occur before setup approval by current design; readiness is a display/contract, not a complete Q0–Q5 transition engine |
| Q2 coding | Stable transcript/segment/version foundation exists | No integrated exact-quotation coding register, method-aware assignments, coverage, approval or code operations |
| Q3 categories | General notes and sources exist | No category/code evidence graph or participant matrix; do not mistake generic records for Q3 |
| Q4 themes | Existing visual UI/art does not implement scientific themes | No theme validation/negative-case/refinement graph or thematic evidence map |
| Q5 reporting | General chapter/statistical DOCX and Markdown exports pass in isolated tests | No full 17-section qualitative report, objective-answer audit, verified literature workflow or confidential/publication output separation |
| Cross-stage scientific contract | Some source preservation and versioning are tested | Full source-to-conclusion/recommendation trace, method adaptation and dependent revalidation remain unimplemented |

## Integrity expectations for later slices

Keep original language/text and exact source version. Code participant evidence in context; label translations and uncertainty. Distinguish participant counts from occurrences, absence from disagreement, and qualitative answers from quantitative/mixed inference. Categories/themes must follow the chosen method; no mandatory reliability or saturation claim is justified by UI status.

Approval provenance and the full dependency graph must be designed with server-side checks, not added solely to interface labels. Existing Q0/Q1 protected fields and tests are useful starting contracts. Generic saves and restore remain alternative mutation paths that must be included in that design.

## Evidence

test-cloud.cjs exercises source wording, mixed-method scope, revisions, transcript consent/uncertainty, private generic responses, study-selected reads, version history and scoped backup. It explicitly approves a transcript while setupApproved=false, then verifies readiness after Q0 changes. This is current behavior, not a newly introduced bypass or an AI self-approval capability.

The synthetic browser displayed exactly two qualitative stage controls. No real transcripts or recordings were accessed.
