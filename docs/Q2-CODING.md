# Q2 systematic qualitative coding

14 December 2026 · Local development on `cda149c` following [ADR-030](DECISION_REGISTER.md#adr-030), [Q1](Q1-INTERVIEWS.md) and [Master Prompt 3.1](QUALITATIVE_REQUIREMENTS.md).

## Acceptance checks

1. Open a study from the qualitative workspace. Read approved interviews in context, including interviewer questions. Permit coding only on a current approved participant segment tied to the approved setup. Preserve separate access to original and translated text.
2. Validate exact quotation offsets, source version, segment, participant, optional speaker code and known time on the server. Reject altered text, fabricated timing, interviewer or unknown speech, foreign records, duplicate assignments and stale saves.
3. Maintain reusable named codes with definitions. Adapt codebook rules to the chosen method. Support overlapping assignments with separate rationales, context, alternatives, notes, minority or contradictory observations, multiple qualitative question or objective links and emergent observations.
4. Report participant segment coverage separately from assignment counts. Require explicit reasons for leaving a participant segment uncoded. Track pending interviews separately. Submit a complete version for review. Require an attributed human decision. Preserve frozen versions and make changed dependencies visible before further use.
5. Keep coding private on both runtimes and out of ordinary state responses and saves. Verify isolation, history, backup and restoration, revision conflicts, multilingual content, keyboard use and narrow and wide layouts in both Aurora themes. Use only synthetic fixtures.
