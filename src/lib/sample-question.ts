// Stage 1 only: one hard-coded question so a round can be played offline.
// From stage 2 the question comes from Supabase via start_attempt(), and the answer only after lock_attempt().

export type Question = {
  number: number;
  text: string;
  answer: number;
  unit: '%';
  min: number;
  max: number;
  sourceName: string;
  sourceUrl: string;
  dataYear: string;
};

// Question bank #2 / the mockup question. Uses Pew's 15.4% (not the mockup's 14%) per CLAUDE.md section 9.
export const sampleQuestion: Question = {
  number: 1,
  text: 'What share of people living in the U.S. were born in another country?',
  answer: 15.4,
  unit: '%',
  min: 0,
  max: 100,
  sourceName: 'Pew Research Center, analysis of Census Bureau Current Population Survey',
  // TODO(stage 2): replace with the exact report URL when the question bank is loaded into Supabase.
  sourceUrl: 'https://www.pewresearch.org/topic/immigration-migration/',
  dataYear: 'June 2025',
};
