// One day's round: a yes/no question, then a handful of guesses on the same topic.
// Everything here ships to the browser, answers included. That is fine for a test round;
// a live daily round has to fetch each question and answer from the server (CLAUDE.md section 6).

const GALLUP = {
  name: 'Gallup, June 1-15, 2026',
  url: 'https://news.gallup.com/poll/712289/americans-support-immigration-down-strong.aspx',
};

export const round = {
  id: 'test-1',
  label: 'Test round 1',
  /** Gallup's wording: "On the whole, do you think immigration is a good thing or a bad thing for this country today?" */
  opinion: 'On the whole, is immigration a good thing for this country today?',
  guesses: [
    {
      short: 'Democrats',
      group: 'Democrats',
      text: 'What share of Democrats say yes, it’s a good thing?',
      answer: 91,
      note: '7% of Democrats called it a bad thing. The rest were mixed or had no opinion.',
      source: GALLUP,
    },
    {
      short: 'Republicans',
      group: 'Republicans',
      text: 'What share of Republicans say yes, it’s a good thing?',
      answer: 50,
      note: '40% of Republicans called it a bad thing. The rest were mixed or had no opinion.',
      source: GALLUP,
    },
    {
      short: 'No legal status',
      text: 'What share of U.S. immigrants don’t have legal status?',
      answer: 27,
      note: 'That’s about 14 million people. Around 6 million of them had temporary protection from deportation.',
      source: {
        name: 'Pew Research Center, 2023 estimate',
        url: 'https://www.pewresearch.org/race-and-ethnicity/2025/08/21/u-s-unauthorized-immigrant-population-reached-a-record-14-million-in-2023/',
      },
    },
    {
      short: 'Born in another country',
      text: 'What share of people in the U.S. were born in another country?',
      answer: 15,
      note: 'It was 15.4% in June 2025, down from a recent high of 15.8% that January.',
      source: {
        name: 'Pew Research Center, June 2025',
        url: 'https://www.pewresearch.org/short-reads/2025/08/21/key-findings-about-us-immigrants/',
      },
    },
    {
      short: 'Immigrant citizens for Trump',
      text: 'Of immigrant citizens who voted in 2024, what share chose Trump?',
      answer: 47,
      note: '51% chose Harris. In 2020, 38% of these voters chose Trump and 59% chose Biden.',
      source: {
        name: 'Pew Research Center, 2024 voters',
        url: 'https://www.pewresearch.org/politics/2025/06/26/behind-trumps-2024-victory-a-more-racially-and-ethnically-diverse-voter-coalition/',
      },
    },
  ],
  footnote: 'Independents: 73% said yes. Gallup surveyed 1,001 U.S. adults, with a margin of error of 4 points overall. It is wider for each party.',
};
