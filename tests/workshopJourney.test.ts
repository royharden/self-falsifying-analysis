import { describe, expect, it } from 'vitest';
import { attemptFromTexts, attemptPayload, saveLocal } from '../src/lib/api/persist';
import { assess } from '../src/lib/assess';
import { engineSourceDigest } from '../src/lib/engineSource';
import { newExecution, observe } from '../src/lib/falsify/bundle';
import { workshopFixture } from '../src/lib/falsify/generate';
import { diffAttempts, validateAttempt } from '../src/lib/falsify/grounding';
import { buildProtocol, DEFAULT_PERMUTATIONS, DEFAULT_SECONDARY_ORDER, DEFAULT_SEED } from '../src/lib/falsify/planSchema';
import { runFull, runOne } from '../src/lib/falsify/runner';
import type { AnalysisRecord } from '../src/lib/record';
import { getSession, listSession, putSession } from '../src/lib/session';

describe('confounded workshop journey', () => {
  it('runs, reruns, refuses an unconfigured save, and round-trips canonical texts', async () => {
    expect(listSession()).toEqual([]);
    expect(DEFAULT_SEED).toBe(19019);

    const fixture = workshopFixture('confounded');
    const built = buildProtocol({
      table: fixture.table,
      dataset: fixture.dataset,
      claim: {
        statement: fixture.suggestion.statement,
        x: fixture.suggestion.x,
        y: fixture.suggestion.y,
        covariate: { kind: 'asserted', column: fixture.suggestion.z, confirmed: true },
        direction: fixture.suggestion.direction,
        delta: fixture.suggestion.delta,
        xUnits: fixture.suggestion.xUnits,
        yUnits: fixture.suggestion.yUnits,
        iidAcknowledged: true,
      },
      seed: DEFAULT_SEED,
      permutations: DEFAULT_PERMUTATIONS,
      secondaryOrder: DEFAULT_SECONDARY_ORDER,
      engineSourceDigest,
      parentAnalysisId: null,
    });
    if (!built.ok) throw new Error(built.errors.join('; '));

    const attempts = runFull(fixture.table, built.protocol);
    expect(attempts[0].outcome).toBe('baseline_reproduced');
    expect(attempts[1].outcome).toBe('challenged_primary');

    const execution = newExecution(crypto.randomUUID(), built.hash, { kind: 'full' }, null);
    execution.startedAt = '2026-11-12T00:00:00.000Z';
    observe(execution, 'execution_started');
    for (const attempt of attempts) {
      observe(execution, 'attempt_started', attempt.ordinal);
      execution.attempts.push(attempt);
      observe(execution, 'attempt_finished', attempt.ordinal);
    }
    observe(execution, 'execution_finished');
    execution.status = 'completed';
    execution.endedAt = '2026-11-12T00:00:01.000Z';

    const record: AnalysisRecord = {
      id: execution.analysisId,
      createdAt: '2026-11-12T00:00:00.000Z',
      datasetName: fixture.title,
      table: fixture.table,
      headerMap: null,
      columns: fixture.columns,
      protocol: built.protocol,
      protocolHash: built.hash,
      originalExecutionId: execution.executionId,
      executions: [execution],
      persistence: { kind: 'local' },
      share: null,
      serverExecutionId: null,
      storedDerived: null,
      savedExecutionIds: [],
    };
    putSession(record);
    const stored = getSession(record.id);
    expect(stored).toBeDefined();
    expect(listSession().map((item) => item.id)).toEqual([record.id]);

    const assessment = assess(stored!);
    expect(assessment.integrityErrors).toEqual([]);
    expect(assessment.headline?.code).toBe('challenged');

    const logged = assessment.execution!;
    for (const attempt of logged.attempts) {
      const rerun = runOne(stored!.table, stored!.protocol, attempt.ordinal);
      expect(rerun.payload).toEqual(attempt.payload);
      expect(diffAttempts(attempt, rerun)).toEqual([]);
      const wire = attemptPayload(stored!.protocol, attempt);
      const rebuilt = attemptFromTexts(attempt.ordinal, wire.recipe_text, wire.terminal_text);
      expect(rebuilt).toEqual(attempt);
      expect(validateAttempt(rebuilt, stored!.protocol)).toEqual([]);
    }

    const again = runFull(stored!.table, stored!.protocol);
    expect(again.map((attempt) => attempt.payload)).toEqual(logged.attempts.map((attempt) => attempt.payload));

    const saved = await saveLocal(
      stored!,
      { headlineCode: assessment.headline!.code, factsHash: assessment.factsHash! },
      `save-${record.id}`,
    );
    expect(saved.ok).toBe(false);
    if (!saved.ok) expect(saved.error).toBe('The backend is not configured (local mode).');
  });
});
