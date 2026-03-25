# Proactive Message Guardrails Rollout

Date: 2026-03-23
Execution Mode: default

## Context and Objective

OpenClaw already has a shared outbound messaging pipeline, but proactive sends still rely too heavily on prompt discipline and thin dry-run output. The objective is to harden proactive outbound messaging so agents can prepare reviewable drafts, fail closed on ambiguous targets, and preserve the fast existing UX for normal in-thread replies.

## Success Criteria

- Proactive `message(action=send)` flows expose a human-reviewable preview before live send.
- Send results include resolved-target metadata that identifies what the system believes it will message.
- Ambiguous target behavior remains fail-closed.
- Normal in-thread replies remain unchanged.
- CLI JSON output exposes the same review metadata as the tool path.
- Prompt guidance clearly requires draft review and user approval for proactive sends.
- Regression coverage exists for prompt guidance, dry-run/send payloads, and ambiguous target handling.

## ASCII Diagram

```text
Agent proactive send
    |
    v
message(action=send, dryRun=true)
    |
    +--> resolvedTarget + preview returned for human review
    |
    `--> user approves
            |
            v
      message(action=send)
            |
            +--> live send result
            `--> explicit verification step (read/list/search when supported)
```

## Business Logic Specification

- Ordinary replies to the current conversation must stay fast and automatic.
- Proactive sends initiated through the `message` tool must behave like guarded external actions:
  - show the normalized target and content first,
  - require explicit user approval before the final send,
  - avoid guessing when target resolution is ambiguous.
- Core OpenClaw must stay provider-agnostic in this phase. Provider-specific diagnostics belong in provider wrappers or skills, not the shared outbound core.

## Technical Implementation Plan

- Extend the shared send-result shape with resolved-target metadata and normalized preview content.
- Thread that enriched metadata through the tool path and CLI JSON output.
- Update the built-in `message` tool guidance so proactive sends follow review -> approval -> send -> verify.
- Keep current target resolution semantics intact, including hard failure on ambiguity.
- Add regression tests around result shape, CLI/output, and prompt guidance.

## Executable Steps

| Step ID | Description                                                  | Business Outcome                                      | Technical Deliverable                                                           | Linear Issue | State     | Evidence                                                        | Last Updated              |
| ------- | ------------------------------------------------------------ | ----------------------------------------------------- | ------------------------------------------------------------------------------- | ------------ | --------- | --------------------------------------------------------------- | ------------------------- |
| GUARD-1 | Create rollout artifact and issue mapping                    | Work stays synchronized across code, plan, and Linear | Plan artifact plus one issue per executable step                                | ROM-1455     | Completed | Plan artifact + Linear decomposition created                    | 2026-03-23T02:16:03-05:00 |
| GUARD-2 | Enrich shared send results with review metadata              | Humans can review proactive sends before delivery     | `resolvedTarget` and `preview` propagated through dry-run and live send results | ROM-1456     | Completed | Shared outbound send path now returns review metadata           | 2026-03-23T02:16:03-05:00 |
| GUARD-3 | Update proactive-send messaging guidance and output surfaces | Agents follow the guarded send workflow consistently  | Prompt guidance plus CLI/output updates for proactive-send review               | ROM-1457     | Completed | Prompt, CLI output, and docs updated for approval-first sends   | 2026-03-23T02:16:03-05:00 |
| GUARD-4 | Add regression coverage and verify behavior                  | Changes are safe and testable                         | Tests for prompt guidance, payload shape, ambiguity, and CLI JSON output        | ROM-1458     | Completed | Targeted tests + TypeScript verification passed                 | 2026-03-23T02:16:03-05:00 |
| GUARD-5 | Close out evidence and issue state                           | Final state is auditable                              | Plan + Linear synchronized with final verification evidence                     | ROM-1459     | Completed | Plan + Linear now reflect final implementation and verification | 2026-03-23T02:16:03-05:00 |

## Linear Issue Mapping

- GUARD-1 -> ROM-1455
- GUARD-2 -> ROM-1456
- GUARD-3 -> ROM-1457
- GUARD-4 -> ROM-1458
- GUARD-5 -> ROM-1459

## Evidence Links and Timestamps

- 2026-03-23T02:05:04-05:00: Confirmed the shared outbound send path flows through `src/infra/outbound/message-action-runner.ts`, `src/infra/outbound/message.ts`, and CLI formatting in `src/commands/message-format.ts`.
- 2026-03-23T02:05:04-05:00: Confirmed `src/infra/outbound/target-resolver.ts` already fails closed on ambiguous directory matches and exposes target source/kind internally.
- 2026-03-23T02:05:04-05:00: Confirmed `src/agents/system-prompt.ts` already has a dedicated `message` tool section, making it the right place for proactive-send guidance.
- 2026-03-23T02:05:04-05:00: Confirmed current `sendMessage(..., dryRun=true)` output is too thin for approval-first review because it lacks normalized text preview and resolved-target metadata.
- 2026-03-23T02:16:03-05:00: Implemented shared send-result enrichment in `src/infra/outbound/message.ts`, `src/infra/outbound/outbound-send-service.ts`, and `src/infra/outbound/message-action-runner.ts` so dry-run and live sends return `resolvedTarget` + `preview`.
- 2026-03-23T02:16:03-05:00: Updated proactive-send guidance and operator output in `src/agents/system-prompt.ts`, `src/commands/message-format.ts`, `docs/cli/message.md`, and `docs/nodes/images.md`.
- 2026-03-23T02:16:03-05:00: Added regression coverage in `src/infra/outbound/message.test.ts`, `src/infra/outbound/message-action-runner.context.test.ts`, `src/infra/outbound/target-resolver.test.ts`, `src/commands/message-format.test.ts`, and `src/agents/system-prompt.test.ts`.
- 2026-03-23T02:16:03-05:00: Verification passed with `pnpm test -- src/infra/outbound/message.test.ts src/infra/outbound/message-action-runner.context.test.ts src/infra/outbound/target-resolver.test.ts src/commands/message-format.test.ts src/agents/system-prompt.test.ts src/infra/outbound/outbound-send-service.test.ts`, `pnpm tsgo`, and `pnpm format`.
