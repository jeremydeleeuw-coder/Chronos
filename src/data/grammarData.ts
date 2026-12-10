import { TenseReference } from '../types/game';

export const TENSE_REFERENCES: TenseReference[] = [
  {
    id: 'present-simple',
    name: 'Present Simple',
    worldId: 'world-1',
    worldLabel: 'World 1 · The Present World',
    formula: 'Subject + base verb (+ -s / -es for he / she / it)',
    uses: [
      'Daily routines and habits (things you do regularly)',
      'General facts and things that are always true',
      'Timetables and fixed schedules (buses, trains, school classes)',
    ],
    signalWords: ['always', 'usually', 'often', 'sometimes', 'every day', 'on Mondays', 'never'],
    positive: 'My sister takes the bus to school every morning.',
    negative: 'My sister does not (doesn’t) take the bus on Saturdays.',
    question: 'Does your sister take the bus to school every day?',
    typicalMistakes: [
      {
        wrong: 'He play football after school.',
        right: 'He plays football after school.',
        why: 'With he, she, or it, remember to add -s to the verb in positive sentences.',
      },
      {
        wrong: 'Does she likes pizza?',
        right: 'Does she like pizza?',
        why: 'After does or doesn’t, always use the base verb without -s.',
      },
    ],
    contrastingExamples: [
      {
        pairA: 'I live in Lyon. (Permanent home)',
        pairB: 'I am staying in Madrid this week. (Temporary visit)',
        note: 'Use Present Simple for permanent facts and Present Continuous for temporary situations.',
      },
    ],
  },
  {
    id: 'present-continuous',
    name: 'Present Continuous',
    worldId: 'world-1',
    worldLabel: 'World 1 · The Present World',
    formula: 'Subject + am / is / are + verb-ing',
    uses: [
      'Actions happening right now at this moment',
      'Temporary situations happening these days or this week',
      'Things that are changing or growing right now',
    ],
    signalWords: ['now', 'right now', 'at the moment', 'today', 'this week', 'Look!', 'Listen!'],
    positive: 'Emma is studying for her English test right now.',
    negative: 'Emma is not (isn’t) watching TV at the moment.',
    question: 'Is Emma studying for her English test right now?',
    typicalMistakes: [
      {
        wrong: 'I am knowing the answer.',
        right: 'I know the answer.',
        why: 'Verbs like know, like, want, need, and believe describe states, not actions. Do not use -ing with them.',
      },
      {
        wrong: 'Look! My friends coming!',
        right: 'Look! My friends are coming!',
        why: 'Never forget am, is, or are before the -ing verb.',
      },
    ],
    contrastingExamples: [
      {
        pairA: 'Tom usually drinks tea in the morning.',
        pairB: 'Today, Tom is drinking coffee because we have no tea.',
        note: 'Present Simple is for normal habits; Present Continuous is for what is happening today or right now.',
      },
    ],
  },
  {
    id: 'simple-past',
    name: 'Simple Past',
    worldId: 'world-2',
    worldLabel: 'World 2 · The Lost Past',
    formula: 'Subject + past verb (-ed for regular / 2nd form for irregular)',
    uses: [
      'Finished actions at a clear time in the past',
      'A story of events that happened one after another',
      'Past habits or situations that are finished now',
    ],
    signalWords: ['yesterday', 'last night', 'last week', 'in 2022', 'two days ago', 'when'],
    positive: 'We visited my grandparents in Rome last summer.',
    negative: 'We did not (didn’t) visit the museum yesterday.',
    question: 'Did you visit the museum yesterday?',
    typicalMistakes: [
      {
        wrong: 'Did you bought new trainers?',
        right: 'Did you buy new trainers?',
        why: 'After did or didn’t, always use the base verb (buy, not bought).',
      },
      {
        wrong: 'She goed to the cinema with her friends.',
        right: 'She went to the cinema with her friends.',
        why: 'Many common verbs are irregular in Simple Past (go → went, see → saw, eat → ate).',
      },
    ],
    contrastingExamples: [
      {
        pairA: 'When my phone rang, I answered it.',
        pairB: 'When my phone rang, I was cooking dinner.',
        note: 'Simple Past + Simple Past = one short action after another. Simple Past + Past Continuous = a short action interrupting a longer one.',
      },
    ],
  },
  {
    id: 'past-continuous',
    name: 'Past Continuous',
    worldId: 'world-2',
    worldLabel: 'World 2 · The Lost Past',
    formula: 'Subject + was / were + verb-ing',
    uses: [
      'An action that was in progress at a specific moment in the past',
      'A longer background action interrupted by a shorter Simple Past action',
      'Two longer actions happening at the same time (with while)',
    ],
    signalWords: ['while', 'at 8 p.m. yesterday', 'all evening', 'when (interruption)'],
    positive: 'I was walking home when it started to rain.',
    negative: 'I was not (wasn’t) sleeping at 9 p.m. last night.',
    question: 'Were you watching the match at 8 p.m. yesterday?',
    typicalMistakes: [
      {
        wrong: 'They was playing video games all afternoon.',
        right: 'They were playing video games all afternoon.',
        why: 'Use were with you, we, and they. Use was only with I, he, she, and it.',
      },
      {
        wrong: 'While I walked to school, I saw my teacher.',
        right: 'While I was walking to school, I saw my teacher.',
        why: 'Use Past Continuous after while for the longer action in progress.',
      },
    ],
    contrastingExamples: [
      {
        pairA: 'At 7 p.m., I made dinner. (I started cooking at 7 p.m.)',
        pairB: 'At 7 p.m., I was making dinner. (I was in the middle of cooking.)',
        note: 'Past Continuous shows an action that was already in progress at a past time.',
      },
    ],
  },
  {
    id: 'past-perfect',
    name: 'Past Perfect Simple',
    worldId: 'world-2',
    worldLabel: 'World 2 · The Lost Past',
    formula: 'Subject + had + past participle (3rd form)',
    uses: [
      'An action that happened earlier than another action in the past',
      'Explaining why something happened later in the past',
    ],
    signalWords: ['before', 'after', 'already', 'by the time', 'never ... before'],
    positive: 'When we arrived at the station, the train had already left.',
    negative: 'I was hungry because I had not (hadn’t) eaten breakfast.',
    question: 'Had you finished your homework before dinner?',
    typicalMistakes: [
      {
        wrong: 'When I got to school, I realized I forgot my bag.',
        right: 'When I got to school, I realized I had forgotten my bag.',
        why: 'Use had + past participle for the action that happened earlier in the past.',
      },
      {
        wrong: 'After she had arrived, she had called me.',
        right: 'After she had arrived, she called me.',
        why: 'Use Past Perfect only for the first action, and Simple Past for the later action.',
      },
    ],
    contrastingExamples: [
      {
        pairA: 'When Ben arrived, the film started. (Ben saw the start.)',
        pairB: 'When Ben arrived, the film had already started. (He missed the start.)',
        note: 'Past Perfect shows clearly that one past event happened before another.',
      },
    ],
  },
  {
    id: 'will',
    name: 'Future with Will',
    worldId: 'world-3',
    worldLabel: 'World 3 · The Future Zone',
    formula: 'Subject + will (’ll) + base verb',
    uses: [
      'Quick decisions made right now at the moment of speaking',
      'Predictions based on what you think or believe (I think, maybe, probably)',
      'Promises and offers to help someone',
    ],
    signalWords: ['I think', 'probably', 'maybe', 'I promise', 'one day', 'next year'],
    positive: 'Wait a second—I will help you carry those heavy bags.',
    negative: 'I promise I will not (won’t) be late for class again.',
    question: 'Will you send me the photos tonight?',
    typicalMistakes: [
      {
        wrong: 'I will to call you after dinner.',
        right: 'I will call you after dinner.',
        why: 'Never put "to" after will or won’t.',
      },
      {
        wrong: 'I think it will rains tomorrow.',
        right: 'I think it will rain tomorrow.',
        why: 'Always use the base form of the verb after will.',
      },
    ],
    contrastingExamples: [
      {
        pairA: '"Your phone is dead!" — "No problem, I’ll lend you my charger." (Instant offer)',
        pairB: 'I’m going to buy a new charger on Saturday. (Plan decided earlier)',
        note: 'Use will for decisions made now; use be going to for plans already made before speaking.',
      },
    ],
  },
  {
    id: 'be-going-to',
    name: 'Be Going To',
    worldId: 'world-3',
    worldLabel: 'World 3 · The Future Zone',
    formula: 'Subject + am / is / are + going to + base verb',
    uses: [
      'Plans and intentions decided before the moment of speaking',
      'Predictions based on clear signs you can see right now',
    ],
    signalWords: ['Look at those clouds!', 'Watch out!', 'next weekend', 'this summer', 'plan to'],
    positive: 'We are going to visit our cousins in Spain this summer.',
    negative: 'She is not (isn’t) going to buy that expensive jacket.',
    question: 'Are you going to watch the new film tonight?',
    typicalMistakes: [
      {
        wrong: 'Look at those black clouds! It will rain!',
        right: 'Look at those black clouds! It is going to rain!',
        why: 'When you can see clear evidence right now, use be going to.',
      },
      {
        wrong: 'We going to play tennis after school.',
        right: 'We are going to play tennis after school.',
        why: 'Always include am, is, or are before going to.',
      },
    ],
    contrastingExamples: [
      {
        pairA: 'I think our team will win the match. (Personal opinion)',
        pairB: 'They are leading 4–0! They are going to win the match! (Clear evidence now)',
        note: 'Opinion = will; strong present evidence = be going to.',
      },
    ],
  },
  {
    id: 'present-continuous-future',
    name: 'Present Continuous (Future Arrangements)',
    worldId: 'world-3',
    worldLabel: 'World 3 · The Future Zone',
    formula: 'Subject + am / is / are + verb-ing (+ future time)',
    uses: [
      'Confirmed plans and appointments with other people (with a time or place)',
      'Travel or events already booked in a calendar',
    ],
    signalWords: ['tomorrow at 4 p.m.', 'tonight', 'this Friday', 'next week', 'at noon'],
    positive: 'I am meeting my dentist tomorrow at 10:30.',
    negative: 'We are not (aren’t) playing football this Friday.',
    question: 'Are you coming to Sam’s birthday party on Saturday?',
    typicalMistakes: [
      {
        wrong: 'I meet my friend at the café at 5 p.m. tomorrow.',
        right: 'I am meeting my friend at the café at 5 p.m. tomorrow.',
        why: 'For personal arrangements with a set time and place, use Present Continuous.',
      },
      {
        wrong: 'It is raining tomorrow afternoon.',
        right: 'It is going to rain / will rain tomorrow afternoon.',
        why: 'Only use Present Continuous for human plans and arrangements, not the weather.',
      },
    ],
    contrastingExamples: [
      {
        pairA: 'I’m going to learn Spanish next year. (Personal intention)',
        pairB: 'I’m flying to Barcelona on Monday morning. (Booked ticket and time)',
        note: 'Be going to = general intention; Present Continuous = fixed arrangement with a set time/place.',
      },
    ],
  },
  {
    id: 'present-perfect-simple',
    name: 'Present Perfect Simple',
    worldId: 'world-4',
    worldLabel: 'World 4 · The Time Paradox',
    formula: 'Subject + have / has + past participle (3rd form)',
    uses: [
      'Past actions with an important result right now',
      'Life experiences at any time up to now (ever / never)',
      'Finished achievements or quantities ("how many") up to now',
      'Situations that started in the past and are still true now (with for / since)',
    ],
    signalWords: ['already', 'yet', 'just', 'ever', 'never', 'since', 'for', 'so far'],
    positive: 'I have finished all my homework, so I can play now.',
    negative: 'She has not (hasn’t) replied to my message yet.',
    question: 'Have you ever visited London?',
    typicalMistakes: [
      {
        wrong: 'I have seen that movie yesterday.',
        right: 'I saw that movie yesterday.',
        why: 'Never use Present Perfect with finished past time words like yesterday, last week, or in 2021.',
      },
      {
        wrong: 'We live here since five years.',
        right: 'We have lived here for five years.',
        why: 'Use Present Perfect (not Present Simple) for how long something has continued up to now, and use "for" with periods of time.',
      },
    ],
    contrastingExamples: [
      {
        pairA: 'I have written three emails today. (Focus on how many finished)',
        pairB: 'I have been writing emails all morning. (Focus on the activity and time)',
        note: 'Present Perfect Simple focuses on finished results; Present Perfect Continuous focuses on duration.',
      },
    ],
  },
  {
    id: 'present-perfect-continuous',
    name: 'Present Perfect Continuous',
    worldId: 'world-4',
    worldLabel: 'World 4 · The Time Paradox',
    formula: 'Subject + have / has + been + verb-ing',
    uses: [
      'Actions that started in the past and are still continuing now',
      'Recent activities with a visible sign now (e.g. tired, wet, dirty hands)',
    ],
    signalWords: ['for', 'since', 'all morning', 'all day', 'how long', 'lately', 'recently'],
    positive: 'Mia has been practising the guitar for two hours.',
    negative: 'I have not (haven’t) been feeling well lately.',
    question: 'How long have you been waiting for the bus?',
    typicalMistakes: [
      {
        wrong: 'I have been knowing Alex since primary school.',
        right: 'I have known Alex since primary school.',
        why: 'With state verbs like know, like, or have (own), use Present Perfect Simple instead of Continuous.',
      },
      {
        wrong: 'How long are you learning English?',
        right: 'How long have you been learning English?',
        why: 'Use Present Perfect Continuous to ask how long an ongoing action has continued until now.',
      },
    ],
    contrastingExamples: [
      {
        pairA: 'Dad has painted the kitchen. (The job is completely finished.)',
        pairB: 'Dad has been painting the kitchen all afternoon. (Focus on the long effort; maybe not finished yet.)',
        note: 'Simple = finished result; Continuous = ongoing activity or duration.',
      },
    ],
  },
];
