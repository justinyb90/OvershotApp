// The daily rounds: each is a yes/no question, then a handful of guesses on the same topic.
// This file stays on the server. The browser only ever gets the round for the current day (see index.js).
//
// Adding a round: append it with the next free `date`. Never change the `id` or the order of the guesses of a round that
// has run: saved answers point at them. The yes/no and the first two guesses come from one poll, split by party.
// Answers are whole numbers, because the slider is. Where the source is more exact, the note gives its figure.

const GALLUP = {
  name: 'Gallup, June 1-15, 2026',
  url: 'https://news.gallup.com/poll/712289/americans-support-immigration-down-strong.aspx',
};

const immigration = {
  id: 'test-1',
  date: '2026-12-24',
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

const GUN_POLL = { name: 'Gallup, Oct. 1-19, 2026', url: 'https://news.gallup.com/poll/716537/majorities-favor-stricter-gun-laws-assault-rifle-ban.aspx' };
const GUN_DEATHS = 'https://www.pewresearch.org/short-reads/2026/04/28/what-the-data-says-about-gun-deaths-in-the-us/';

const guns = {
  id: 'guns-1',
  date: '2026-12-25',
  /** Gallup's wording: "In general, do you feel that the laws covering the sale of firearms should be made more strict, less strict, or kept as they are now?" */
  opinion: 'Should the laws on gun sales be made more strict?',
  guesses: [
    {
      short: 'Democrats',
      group: 'Democrats',
      text: 'What share of Democrats say yes, make them more strict?',
      answer: 89,
      note: '9% of Democrats would keep the laws as they are, and 1% want them less strict.',
      source: GUN_POLL,
    },
    {
      short: 'Republicans',
      group: 'Republicans',
      text: 'What share of Republicans say yes, make them more strict?',
      answer: 16,
      note: 'Half of Republicans would keep the laws as they are. 31% want them less strict.',
      source: GUN_POLL,
    },
    {
      short: 'Gun deaths by suicide',
      text: 'What share of U.S. gun deaths are suicides?',
      answer: 62,
      note: 'That was 27,593 people in 2024. Homicides were 35% of gun deaths.',
      source: { name: 'Pew Research Center (CDC data), 2024', url: GUN_DEATHS },
    },
    {
      short: 'Gun murders with a rifle',
      text: 'What share of U.S. gun murders are recorded as involving a rifle of any kind?',
      answer: 3,
      note: 'Handguns were 53%. In 42% of cases it was another type or the police report didn’t say.',
      source: { name: 'Pew Research Center (FBI data), 2024', url: GUN_DEATHS },
    },
    {
      short: 'Republicans who own a gun',
      text: 'What share of Republicans personally own a gun?',
      answer: 47,
      note: 'Among Democrats it’s 20%. Among all U.S. adults it’s 31%.',
      source: GUN_POLL,
    },
  ],
  footnote: 'All U.S. adults: 56% want stricter laws. Gallup surveyed 1,200 adults, with a margin of error of 4 points overall. It is wider for each party.',
};

const JFK_POLL = { name: 'Gallup, Oct. 2-23, 2023', url: 'https://news.gallup.com/poll/514310/decades-later-americans-doubt-lone-gunman-killed-jfk.aspx' };

const kennedy = {
  id: 'kennedy-1',
  date: '2026-12-26',
  opinion: 'Was there a conspiracy to kill President John F. Kennedy?',
  guesses: [
    {
      short: 'Democrats',
      group: 'Democrats',
      text: 'What share of Democrats say yes, others were involved?',
      answer: 55,
      note: '39% of Democrats said one man acted alone.',
      source: JFK_POLL,
    },
    {
      short: 'Republicans',
      group: 'Republicans',
      text: 'What share of Republicans say yes, others were involved?',
      answer: 71,
      note: '25% of Republicans said one man acted alone.',
      source: JFK_POLL,
    },
    {
      short: 'Kennedy’s 1960 vote',
      text: 'What share of the popular vote did Kennedy win in 1960?',
      answer: 50,
      note: 'It was 49.7%, to Nixon’s 49.5%. About 119,000 votes separated them, out of more than 68 million.',
      source: { name: 'The American Presidency Project, 1960 election', url: 'https://www.presidency.ucsb.edu/statistics/elections/1960' },
    },
    {
      short: 'Protestants for Kennedy',
      text: 'Kennedy became the first Catholic president. In Gallup’s final 1960 poll, what share of Protestants backed him?',
      answer: 38,
      note: 'Among Catholics it was 78%.',
      source: { name: 'Gallup, 1960 final pre-election poll', url: 'https://news.gallup.com/poll/11911/protestant-catholic-vote.aspx' },
    },
    {
      short: 'Approval after the Bay of Pigs',
      text: 'The 1961 Bay of Pigs invasion of Cuba failed. What was Kennedy’s approval rating right after it?',
      answer: 83,
      note: 'It went up, from 78% just before the invasion.',
      source: { name: 'Gallup, spring 1961', url: 'https://news.gallup.com/vault/190772/gallup-vault-cuba-embargo-popular-bay-pigs-fiasco.aspx' },
    },
  ],
  footnote: 'Independents: 68% said others were involved. Gallup surveyed 1,009 U.S. adults, with a margin of error of 4 points overall. It is wider for each party.',
};

const TAX_POLL = { name: 'Gallup, March 2-18, 2026', url: 'https://news.gallup.com/poll/707951/americans-tax-views-remain-negative.aspx' };
const IRS = { name: 'Tax Foundation (IRS data), tax year 2023', url: 'https://taxfoundation.org/data/all/federal/who-pays-federal-income-taxes-tax-year-2023/' };

const taxes = {
  id: 'taxes-1',
  date: '2026-12-27',
  /** Gallup's wording: "Do you regard the income tax which you will have to pay this year as fair?" */
  opinion: 'Is the income tax you have to pay this year fair?',
  guesses: [
    {
      short: 'Democrats',
      group: 'Democrats',
      text: 'What share of Democrats say yes, their income tax is fair?',
      answer: 52,
      note: '46% of Democrats said it isn’t fair.',
      source: TAX_POLL,
    },
    {
      short: 'Republicans',
      group: 'Republicans',
      text: 'What share of Republicans say yes, their income tax is fair?',
      answer: 57,
      note: '40% of Republicans said it isn’t fair.',
      source: TAX_POLL,
    },
    {
      short: 'Income tax from the top 1%',
      text: 'What share of all federal income tax is paid by the top 1% of earners?',
      answer: 38,
      note: 'It was 38.4%. You needed income of at least $675,602 to be in the top 1%.',
      source: IRS,
    },
    {
      short: 'Income earned by the top 1%',
      text: 'What share of all income reported to the IRS goes to the top 1% of earners?',
      answer: 21,
      note: 'It was 20.6%. The bottom half of earners got 12.3%.',
      source: IRS,
    },
    {
      short: 'Income tax from the bottom half',
      text: 'What share of all federal income tax is paid by the bottom half of earners?',
      answer: 3,
      note: 'It was 3.3%, from people with incomes under $53,801. This leaves out Social Security, Medicare and sales taxes.',
      source: IRS,
    },
  ],
  footnote: 'All U.S. adults: 47% said fair. Gallup surveyed 1,000 adults, with a margin of error of 4 points overall. It is wider for each party.',
};

const ABORTION_POLL = {
  name: 'Pew Research Center, Jan. 20-26, 2026',
  url: 'https://www.pewresearch.org/politics/2026/03/12/majority-of-americans-continue-to-say-abortion-should-be-legal-in-all-or-most-cases/',
};
const CDC = { name: 'CDC Abortion Surveillance, 2022', url: 'https://www.cdc.gov/mmwr/volumes/73/ss/ss7307a1.htm' };

const abortion = {
  id: 'abortion-1',
  date: '2026-12-28',
  /** Pew's wording: "Do you think abortion should be legal in all cases, legal in most cases, illegal in most cases, illegal in all cases?" */
  opinion: 'Should abortion be legal in all or most cases?',
  guesses: [
    {
      short: 'Democrats',
      group: 'Democrats',
      text: 'What share of Democrats say yes, legal in all or most cases?',
      answer: 84,
      note: 'It has been at least 84% in every Pew survey since 2022.',
      source: ABORTION_POLL,
    },
    {
      short: 'Republicans',
      group: 'Republicans',
      text: 'What share of Republicans say yes, legal in all or most cases?',
      answer: 36,
      note: 'That’s down from 41% in 2024. 63% of Republicans said illegal in all or most cases.',
      source: ABORTION_POLL,
    },
    {
      short: 'At 21 weeks or later',
      text: 'What share of U.S. abortions happen at 21 weeks of pregnancy or later?',
      answer: 1,
      note: 'It was 1.1%. Another 92.8% were at 13 weeks or earlier. Some states, including California, don’t report to the CDC.',
      source: CDC,
    },
    {
      short: 'Already had a child',
      text: 'What share of U.S. women having an abortion had already given birth before?',
      answer: 59,
      note: 'It was 59.4%.',
      source: CDC,
    },
    {
      short: 'Were married',
      text: 'What share of U.S. women having an abortion were married?',
      answer: 12,
      note: 'It was 12.3%.',
      source: CDC,
    },
  ],
  footnote: 'All U.S. adults: 60% said legal in all or most cases. Pew surveyed 8,512 adults. Each party includes independents who lean toward it, with a margin of error of about 2 points.',
};

const NUCLEAR_POLL = { name: 'Gallup, March 2-18, 2026', url: 'https://news.gallup.com/poll/708620/less-support-solar-wind-energy-nuclear.aspx' };
const EIA = { name: 'U.S. Energy Information Administration, 2025', url: 'https://www.eia.gov/energyexplained/electricity/electricity-in-the-us.php' };

const nuclear = {
  id: 'energy-1',
  date: '2026-12-29',
  /** Gallup's wording: "Overall, would you strongly favor, somewhat favor, somewhat oppose or strongly oppose the construction of a nuclear energy plant in your area as one of the ways to provide electricity for the U.S.?" */
  opinion: 'Would you favor building a nuclear power plant in your area?',
  guesses: [
    {
      short: 'Democrats',
      group: 'Democrats',
      text: 'What share of Democrats say yes, build one in their area?',
      answer: 40,
      note: '59% of Democrats were opposed.',
      source: NUCLEAR_POLL,
    },
    {
      short: 'Republicans',
      group: 'Republicans',
      text: 'What share of Republicans say yes, build one in their area?',
      answer: 59,
      note: '40% of Republicans were opposed.',
      source: NUCLEAR_POLL,
    },
    {
      short: 'Electricity from nuclear',
      text: 'What share of U.S. electricity comes from nuclear power?',
      answer: 18,
      note: 'That’s slightly more than coal, at 17%.',
      source: EIA,
    },
    {
      short: 'Electricity from natural gas',
      text: 'What share of U.S. electricity comes from natural gas?',
      answer: 41,
      note: 'It’s the biggest source. Renewables are about 24%, led by wind at 11%.',
      source: EIA,
    },
    {
      short: 'Drop in CO2 per person',
      text: 'From 2005 to 2023, by what percent did U.S. energy-related CO2 emissions per person fall?',
      answer: 30,
      note: 'Total emissions fell 20% while the population grew 14%. The main reason was burning less coal for electricity.',
      source: { name: 'U.S. Energy Information Administration, 2005-2023', url: 'https://www.eia.gov/todayinenergy/detail.php?id=66104' },
    },
  ],
  footnote: 'All U.S. adults: 45% were in favor. Gallup surveyed 1,000 adults, with a margin of error of 4 points overall. Each party includes independents who lean toward it, and its margin is wider.',
};

const MARRIAGE_POLL = { name: 'Gallup, May 1-17, 2026', url: 'https://news.gallup.com/poll/710810/support-lgbtq-issues-remains-down-peak.aspx' };
const IDENTITY = { name: 'Gallup, 2025', url: 'https://news.gallup.com/poll/702206/lgbtq-identification-holds.aspx' };

const marriage = {
  id: 'marriage-1',
  date: '2026-12-30',
  /** Gallup's wording: "Do you think marriages between same-sex couples should or should not be recognized by the law as valid, with the same rights as traditional marriages?" */
  opinion: 'Should the law recognize marriages between same-sex couples?',
  guesses: [
    {
      short: 'Democrats',
      group: 'Democrats',
      text: 'What share of Democrats say yes, recognize same-sex marriages?',
      answer: 87,
      note: '12% of Democrats said the law shouldn’t.',
      source: MARRIAGE_POLL,
    },
    {
      short: 'Republicans',
      group: 'Republicans',
      text: 'What share of Republicans say yes, recognize same-sex marriages?',
      answer: 37,
      note: 'That’s down from 55% in 2022.',
      source: MARRIAGE_POLL,
    },
    {
      short: 'LGBTQ+ adults',
      text: 'What share of U.S. adults identify as LGBTQ+?',
      answer: 9,
      note: 'It was 3.5% in 2012.',
      source: IDENTITY,
    },
    {
      short: 'LGBTQ+, ages 18 to 29',
      text: 'What share of U.S. adults ages 18 to 29 identify as LGBTQ+?',
      answer: 23,
      note: 'Most of them, 16% of the whole age group, identify as bisexual.',
      source: IDENTITY,
    },
    {
      short: 'Transgender adults',
      text: 'What share of U.S. adults identify as transgender?',
      answer: 1,
      note: 'It was 1.1%. Among adults ages 18 to 29 it was 3%.',
      source: IDENTITY,
    },
  ],
  footnote: 'Independents: 67% said yes. Gallup surveyed 1,001 U.S. adults, with a margin of error of 4 points overall. It is wider for each party.',
};

const UNION_POLL = { name: 'Gallup, Aug. 3-24, 2026', url: 'https://news.gallup.com/poll/713936/record-high-unions-influence' };
const UNION_RATE = { name: 'U.S. Bureau of Labor Statistics, 2025', url: 'https://www.bls.gov/opub/ted/2026/union-membership-rate-10-0-percent-in-2025.htm' };

const work = {
  id: 'work-1',
  date: '2026-12-31',
  /** Gallup's wording: "Do you approve or disapprove of labor unions?" */
  opinion: 'Do you approve of labor unions?',
  guesses: [
    {
      short: 'Democrats',
      group: 'Democrats',
      text: 'What share of Democrats say yes, they approve of labor unions?',
      answer: 89,
      note: '5% of Democrats disapproved. The rest had no opinion.',
      source: UNION_POLL,
    },
    {
      short: 'Republicans',
      group: 'Republicans',
      text: 'What share of Republicans say yes, they approve of labor unions?',
      answer: 52,
      note: '43% of Republicans disapproved. The rest had no opinion.',
      source: UNION_POLL,
    },
    {
      short: 'Workers in a union',
      text: 'What share of U.S. workers belong to a union?',
      answer: 10,
      note: 'In private companies it’s 5.9%.',
      source: UNION_RATE,
    },
    {
      short: 'Government workers in a union',
      text: 'What share of U.S. government workers belong to a union?',
      answer: 33,
      note: 'It was 32.9%, more than five times the private-sector rate.',
      source: UNION_RATE,
    },
    {
      short: 'At or below $7.25 an hour',
      text: 'What share of U.S. hourly workers earn the federal minimum wage ($7.25) or less?',
      answer: 1,
      note: 'That’s 844,000 people. Many states set a higher minimum.',
      source: { name: 'U.S. Bureau of Labor Statistics, 2025', url: 'https://www.bls.gov/cps/cpsaat44.htm' },
    },
  ],
  footnote: 'Independents: 70% approved. Gallup surveyed 1,200 U.S. adults, with a margin of error of 4 points overall. It is wider for each party.',
};

/** In date order, one per day. The last one stays up until the next is added. */
export const rounds = [immigration, guns, kennedy, taxes, abortion, nuclear, marriage, work];

const HOUR = 3_600_000;
const utcDay = (ms) => new Date(ms).toISOString().slice(0, 10);

/** The latest date anywhere on Earth (UTC+14). */
const lastDay = (now) => utcDay(+now + 14 * HOUR);

/**
 * The player's own date (YYYY-MM-DD), so rounds change at their midnight (Justin, Dec 25). It comes from their device, so it's
 * held to dates that exist somewhere right now: setting the clock ahead can't open next week's rounds.
 */
export function playerDay(day, now) {
  if (!/^\d{4}-\d\d-\d\d$/.test(day)) return utcDay(+now - 12 * HOUR);
  const first = utcDay(+now - 12 * HOUR);
  const last = lastDay(now);
  return day < first ? first : day > last ? last : day;
}

const startedBy = (day) => rounds.filter((r, i) => i === 0 || r.date <= day);

/** Rounds that have started for anyone, anywhere. */
export const startedRounds = (now) => startedBy(lastDay(now));

/** What the browser gets: the round for that day, its number, and whether another follows. Nothing about later rounds. */
export function roundFor(day) {
  const n = startedBy(day).length;
  const { date, ...round } = rounds[n - 1];
  return { ...round, label: `Round ${n}`, more: n < rounds.length };
}
