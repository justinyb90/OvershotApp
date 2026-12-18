// Shared cases: the same file is checked against the Postgres score_guess() in supabase/tests/stage2.test.sql,
// so the app and the server can't drift apart (CLAUDE.md section 5).
import cases from './scoring-cases.json';
import { scoreAttempt } from './scoring';

describe('scoring cases shared with the server', () => {
  it.each(cases)('guess $guess vs $actual at $seconds s', (c) => {
    const r = scoreAttempt(c);
    expect(r.accuracy).toBeCloseTo(c.accuracy, 4);
    expect(r.bonus).toBe(c.bonus);
    expect(r.score).toBe(c.score);
    expect(r.exact).toBeCloseTo(c.exact, 4);
  });
});
