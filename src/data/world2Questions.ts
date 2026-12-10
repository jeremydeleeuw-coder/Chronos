import { World2Challenge, World2Question } from '../types/game';

/**
 * WORLD 2: THE LOST PAST — B1 Question Database
 * 6 Challenges × 3 Questions = 18 B1 Questions
 *
 * Story: The Great Astrolabe, an ancient machine controlling historical events,
 * has shattered. Events are happening in the wrong order.
 *
 * Each challenge follows a 3-step progression:
 *   Question 1: Easy (straightforward application of the rule)
 *   Question 2: Intermediate (simple everyday context)
 *   Question 3: Challenge (clear B1 distinction between related past forms)
 */

export const WORLD2_CHALLENGES: World2Challenge[] = [
  {
    id: 'w2-c1',
    number: 1,
    title: 'Challenge 1 · The Missing Hour',
    subtitle: 'Simple Past — Regular & Irregular Verbs',
    focus: 'Simple Past (Affirmative, Negative & Questions)',
    description:
      'Put yesterday’s finished events back in order using regular and irregular verbs in everyday situations.',
    chronosIntro:
      'Interesting... An entire hour vanished from yesterday, and most agents confuse past and present. Rebuild it properly with Simple Past.',
  },
  {
    id: 'w2-c2',
    number: 2,
    title: 'Challenge 2 · What Were You Doing?',
    subtitle: 'Past Continuous — Actions in Progress & Interruptions',
    focus: 'Past Continuous (was / were + -ing)',
    description:
      'Describe what people were doing at a specific moment in the past and what was happening when something interrupted them.',
    chronosIntro:
      'Return to the exact second the Astrolabe shattered. Separate background actions in progress from sudden interruptions.',
  },
  {
    id: 'w2-c3',
    number: 3,
    title: 'Challenge 3 · Before It Happened',
    subtitle: 'Past Perfect Simple — The Past Before the Past',
    focus: 'Past Perfect (had + past participle)',
    description:
      'Show which action happened earlier in the past using before, after, already, and by the time.',
    chronosIntro:
      'History is tangled. Use Past Perfect Simple to prove you know what had already happened before another moment in the past.',
  },
  {
    id: 'w2-c4',
    number: 4,
    title: 'Challenge 4 · The Time Detective',
    subtitle: 'Mixed Simple Past, Past Continuous & Past Perfect',
    focus: 'Choosing the Right Past Tense by Meaning',
    description:
      'Read each clue carefully, spot common mistakes, and choose the past tense that fits the real situation.',
    chronosIntro:
      'Careful! One wrong past tense turns a clear timeline into chaos. Watch out for the classic Present Perfect trap with finished times.',
  },
  {
    id: 'w2-c5',
    number: 5,
    title: 'Challenge 5 · The Witness Interview',
    subtitle: 'Dialogue Between a Detective & Three Witnesses',
    focus: 'All Three Past Tenses in Conversation',
    description:
      'Read what Mia, Noah, and Clara saw outside the museum and complete their answers using the right past tense.',
    chronosIntro:
      'Three witnesses stood near the museum when history cracked. Examine their words—and do not let their details slip.',
  },
  {
    id: 'w2-c6',
    number: 6,
    title: 'Challenge 6 · The Final Investigation',
    subtitle: 'Reconstruct the Mystery Step by Step',
    focus: 'Chronological Reconstruction Across All Past Tenses',
    description:
      'Put the final three clues together in chronological order to discover what really happened to the Great Astrolabe.',
    chronosIntro:
      'Final investigation, Agent. Reconstruct the exact sequence of events and prove you can restore the Great Astrolabe.',
  },
];

export const WORLD2_QUESTIONS: World2Question[] = [
  // =========================================================================
  // CHALLENGE 1 – THE MISSING HOUR (Simple Past: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w2-c1-q1',
    challengeId: 'w2-c1',
    order: 1,
    tenseId: 'simple-past',
    grammarTag: 'Easy · Simple Past Affirmative (Irregular)',
    type: 'multiple-choice',
    instruction: 'Choose the correct Simple Past form of the irregular verb "go".',
    prompt: 'Yesterday afternoon, my friends and I ___ to the sports centre after school.',
    options: ['go', 'went', 'were going', 'have gone'],
    correctAnswer: 'went',
    hint: '"Yesterday afternoon" is a finished past time, and "go" is an irregular verb.',
    explanation:
      'Use Simple Past ("went") for finished actions at a clear time in the past like "yesterday afternoon". Do not use Present Perfect ("have gone") with "yesterday" (a common mistake for French speakers).',
    chronosMessage:
      'Wise choice. You ignored the Present Perfect bait and honoured the irregular past form.',
    xp: 30,
  },
  {
    id: 'w2-c1-q2',
    challengeId: 'w2-c1',
    order: 2,
    tenseId: 'simple-past',
    grammarTag: 'Intermediate · Simple Past Negative',
    type: 'fill-blank',
    instruction:
      'Complete the negative Simple Past sentence using the verb in brackets.',
    prompt: 'Type the negative Simple Past form (for example: "didn\'t" or "did not" + verb).',
    contextBefore: 'Sam was very busy last night, so he',
    contextAfter: '(not / watch) the film with us.',
    acceptedAnswers: ["didn't watch", 'did not watch'],
    correctAnswer: "didn't watch",
    hint: 'Use "didn\'t" (or "did not") + the base form of the verb (no -ed!).',
    explanation:
      'In Simple Past negatives, use "didn\'t" + base verb ("didn\'t watch"). Never add -ed after "didn\'t" (not "didn\'t watched").',
    chronosMessage:
      'Clean structure. "Didn’t" carries the past—leaving the main verb untouched.',
    xp: 35,
  },
  {
    id: 'w2-c1-q3',
    challengeId: 'w2-c1',
    order: 3,
    tenseId: 'simple-past',
    grammarTag: 'Challenge · Simple Past Question (French-learner trap)',
    type: 'multiple-choice',
    instruction: 'Choose the grammatically correct Simple Past question.',
    prompt: 'Which question about last weekend is correct in English?',
    options: [
      'Did you buy anything nice at the market on Saturday?',
      'Did you bought anything nice at the market on Saturday?',
      'Have you bought anything nice at the market on Saturday?',
      'Were you buy anything nice at the market on Saturday?',
    ],
    correctAnswer: 'Did you buy anything nice at the market on Saturday?',
    hint: 'Look at "on Saturday" (a finished time). Start Simple Past questions with "Did + subject + base verb".',
    explanation:
      'Simple Past questions follow "Did + subject + base verb" ("Did you buy...?"). "Did you bought" is wrong because you cannot put two past forms together. "Have you bought... on Saturday" is wrong because "on Saturday" is a finished past time.',
    chronosMessage:
      'Challenge 1 restored. The missing hour obeys chronology once more.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 2 – WHAT WERE YOU DOING? (Past Continuous: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w2-c2-q1',
    challengeId: 'w2-c2',
    order: 1,
    tenseId: 'past-continuous',
    grammarTag: 'Easy · Action in Progress at a Past Time',
    type: 'multiple-choice',
    instruction: 'Choose the correct Past Continuous form for a plural subject.',
    prompt: 'At 8 p.m. last night, my brother and I ___ a football match on TV.',
    options: ['was watching', 'were watching', 'watched', 'are watching'],
    correctAnswer: 'were watching',
    hint: '"My brother and I" means "we" (plural). Which helper goes with "we": "was" or "were"?',
    explanation:
      'Use Past Continuous ("were watching") for an action in progress at an exact time in the past ("At 8 p.m. last night"). With plural subjects ("we" = my brother and I), use "were", not "was".',
    chronosMessage:
      'Accurate. Plural subjects demand "were"—never forget agreement.',
    xp: 30,
  },
  {
    id: 'w2-c2-q2',
    challengeId: 'w2-c2',
    order: 2,
    tenseId: 'past-continuous',
    grammarTag: 'Intermediate · Past Continuous Negative / Parallel Action',
    type: 'fill-blank',
    instruction:
      'Complete the sentence to show what was NOT happening when the lights went out.',
    prompt: 'Type the negative Past Continuous form of the verb in brackets.',
    contextBefore: 'When the power went off at 9:30 p.m., Emma',
    contextAfter: '(not / sleep)—she was reading a book in bed.',
    acceptedAnswers: ["wasn't sleeping", 'was not sleeping'],
    correctAnswer: "wasn't sleeping",
    hint: 'Use "wasn\'t" (or "was not") + verb-ing for Emma (she).',
    explanation:
      'We use Past Continuous negative ("wasn\'t sleeping") to say an action was not in progress at that past moment. "Didn\'t sleep" would mean she stayed awake all night, not just at 9:30 p.m.',
    chronosMessage:
      'Correct. At that exact moment, reading was in progress and sleep was not.',
    xp: 35,
  },
  {
    id: 'w2-c2-q3',
    challengeId: 'w2-c2',
    order: 3,
    tenseId: 'past-continuous',
    grammarTag: 'Challenge · Interrupted Background Action',
    type: 'multiple-choice',
    instruction: 'Choose the tense for the longer action interrupted by a sudden event.',
    prompt: 'I ___ to school this morning when it suddenly started to rain.',
    options: ['walked', 'was walking', 'had walked', 'am walking'],
    correctAnswer: 'was walking',
    hint: 'Which action was already in progress when the rain started?',
    explanation:
      'Use Past Continuous ("was walking") for a longer background action that was interrupted by a shorter Simple Past event ("started to rain"). Using "walked" suggests you only started walking after the rain began.',
    chronosMessage:
      'Challenge 2 cleared. You can tell a continuing scene apart from a sudden interruption.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 3 – BEFORE IT HAPPENED (Past Perfect: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w2-c3-q1',
    challengeId: 'w2-c3',
    order: 1,
    tenseId: 'past-perfect',
    grammarTag: 'Easy · Past Perfect with "Already"',
    type: 'fill-blank',
    instruction:
      'Complete the sentence with Past Perfect Simple to show that the film began before you arrived.',
    prompt: 'Type the Past Perfect form ("had already" + past participle).',
    contextBefore: 'When we got to the cinema, the film',
    contextAfter: '(already / start), so we missed the beginning.',
    acceptedAnswers: ['had already started', "'d already started"],
    correctAnswer: 'had already started',
    hint: 'Use "had" + "already" + the 3rd form of "start".',
    explanation:
      'We use Past Perfect Simple ("had already started") to show an action happened earlier than another past action ("got to the cinema").',
    chronosMessage:
      'Correct. Punctuality may not save them, but Past Perfect saves the timeline.',
    xp: 30,
  },
  {
    id: 'w2-c3-q2',
    challengeId: 'w2-c3',
    order: 2,
    tenseId: 'past-perfect',
    grammarTag: 'Intermediate · Earlier Life Experience Before a Past Trip',
    type: 'multiple-choice',
    instruction: 'Choose the tense that explains WHY Maria felt nervous at the airport.',
    prompt: 'Maria felt nervous at the airport last summer because she ___ on a plane before.',
    options: ["wasn't flying", 'had never flown', 'never flies', 'has never flown'],
    correctAnswer: 'had never flown',
    hint: 'Look at "before" and "last summer"—until that trip, she had no experience flying.',
    explanation:
      'Use Past Perfect ("had never flown") to talk about experience (or no experience) before a moment in the past ("last summer"). "Has never flown" connects to now (present), not last summer.',
    chronosMessage:
      'Sharp reasoning. Before a past moment, experience always belongs to Past Perfect.',
    xp: 35,
  },
  {
    id: 'w2-c3-q3',
    challengeId: 'w2-c3',
    order: 3,
    tenseId: 'past-perfect',
    grammarTag: 'Challenge · "By the time" + Past Perfect vs. Simple Past',
    type: 'multiple-choice',
    instruction: 'Choose the correct combination to show which event happened first.',
    prompt:
      'By the time Leo reached the bus stop, the 8:15 bus ___ and only three people were waiting for the next one.',
    options: ['already left', 'had already left', 'was already leaving', 'has already left'],
    correctAnswer: 'had already left',
    hint: 'Leo missed the 8:15 bus because it departed BEFORE he arrived at the stop.',
    explanation:
      'After "By the time + Simple Past" ("reached"), use Past Perfect ("had already left") to show the bus departed before he got there. "Was already leaving" means he still saw it pulling away.',
    chronosMessage:
      'Challenge 3 complete. You placed the earlier past where it belongs—few students master that quickly.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 4 – THE TIME DETECTIVE (Mixed Past Tenses: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w2-c4-q1',
    challengeId: 'w2-c4',
    order: 1,
    tenseId: 'simple-past',
    grammarTag: 'Easy · Detective: Finished Past Time Trap',
    type: 'error-fix',
    instruction:
      'Find the tense mistake (a very common French-to-English error!) and type ONLY the corrected verb (1 word).',
    prompt: 'Fix the incorrect verb:',
    buggySentence: 'I have bought a new pair of trainers at the mall last Saturday.',
    acceptedAnswers: ['bought', 'i bought'],
    correctAnswer: 'bought',
    hint: '"Last Saturday" is a finished past time. Do NOT use "have bought" (Present Perfect)—use Simple Past!',
    explanation:
      'In English, finished time expressions like "last Saturday" or "yesterday" require Simple Past ("bought"), never Present Perfect ("have bought").',
    chronosMessage:
      'Well spotted. "Last Saturday" seals the door on Present Perfect.',
    xp: 30,
  },
  {
    id: 'w2-c4-q2',
    challengeId: 'w2-c4',
    order: 2,
    tenseId: 'simple-past',
    grammarTag: 'Intermediate · Detective: Long Action vs. Short Event',
    type: 'multiple-choice',
    instruction: 'Choose the tense for the short event that happened during a bike ride.',
    prompt: 'While Sarah was riding her bike through the park, she ___ a silver key on the path.',
    options: ['was finding', 'found', 'had found', 'has found'],
    correctAnswer: 'found',
    hint: 'Riding her bike was the long background action. Finding the key was one sudden, short moment!',
    explanation:
      'Use Simple Past ("found") for the short action that happened in the middle of a longer Past Continuous action ("was riding"). "Was finding" sounds unnatural for a sudden discovery.',
    chronosMessage:
      'Precise. A sudden discovery cuts across a longer journey in Simple Past.',
    xp: 35,
  },
  {
    id: 'w2-c4-q3',
    challengeId: 'w2-c4',
    order: 3,
    tenseId: 'past-perfect',
    grammarTag: 'Challenge · Detective: Earlier Experience Before a Past Trip',
    type: 'multiple-choice',
    instruction: 'Read the full situation and decide which tense matches the timeline.',
    prompt:
      'Tom didn’t need a map to find the museum café because he ___ there twice before.',
    options: ['was visiting', 'had visited', 'visits', 'has visited'],
    correctAnswer: 'had visited',
    hint: 'He visited the café TWICE BEFORE that day in the past.',
    explanation:
      'Use Past Perfect ("had visited") to talk about earlier visits that happened before a past moment ("didn\'t need a map"). "Was visiting" would mean he was inside the café at that exact moment.',
    chronosMessage:
      'Challenge 4 solved. Your command of the past is growing sharper.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 5 – THE WITNESS INTERVIEW (Detective + 3 Witnesses: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w2-c5-q1',
    challengeId: 'w2-c5',
    order: 1,
    tenseId: 'past-continuous',
    grammarTag: 'Easy · Witness 1 (Mia): Action in Progress at 4 p.m.',
    type: 'dialogue-choice',
    instruction:
      'Read Witness 1’s statement and choose the verb that shows what she was doing at 4 p.m.',
    prompt: 'Complete Mia’s answer:',
    dialogue: [
      {
        speaker: 'Detective',
        text: 'Mia, what were you doing at 4 p.m. when the Great Astrolabe broke inside the museum?',
      },
      {
        speaker: 'Witness 1 (Mia)',
        text: 'I ___ outside at the corner café with my friend, drinking hot chocolate.',
        isTarget: true,
      },
    ],
    options: ['sat', 'was sitting', 'were sitting', 'had sit'],
    correctAnswer: 'was sitting',
    hint: 'The detective asked "What were you doing at 4 p.m.?" Answer with Past Continuous for "I".',
    explanation:
      'Use Past Continuous ("was sitting") to describe an activity in progress at a specific past time (4 p.m.). "Were sitting" is wrong for "I", and "had sit" is grammatically incorrect.',
    chronosMessage:
      'Witness 1 logged. Her timeline at 4 p.m. is solid.',
    xp: 30,
  },
  {
    id: 'w2-c5-q2',
    challengeId: 'w2-c5',
    order: 2,
    tenseId: 'simple-past',
    grammarTag: 'Intermediate · Witness 2 (Noah): Simple Past Negative',
    type: 'dialogue-choice',
    instruction:
      'Complete Witness 2’s reply using the negative Simple Past form.',
    prompt: 'Complete Noah’s answer:',
    dialogue: [
      {
        speaker: 'Detective',
        text: 'Noah, you stood right next to the museum window. Did you hear the glass crash?',
      },
      {
        speaker: 'Witness 2 (Noah)',
        text: 'No, I ___ anything! I had my headphones on and the music was loud.',
        isTarget: true,
      },
    ],
    options: ["didn't heard", "didn't hear", "wasn't hearing", "haven't heard"],
    correctAnswer: "didn't hear",
    hint: 'Use Simple Past negative ("didn\'t" + base verb) for a finished past question.',
    explanation:
      'Use "didn\'t hear" (Simple Past negative). Never write "didn\'t heard" because after "didn\'t" the verb always returns to its base form. Also, "hear" is a sense verb that rarely takes -ing.',
    chronosMessage:
      'Witness 2 verified. Good—you did not fall for "didn’t heard".',
    xp: 35,
  },
  {
    id: 'w2-c5-q3',
    challengeId: 'w2-c5',
    order: 3,
    tenseId: 'past-perfect',
    grammarTag: 'Challenge · Witness 3 (Clara): Earlier Departure',
    type: 'dialogue-choice',
    instruction:
      'Complete Witness 3’s statement to show what happened BEFORE she ran inside.',
    prompt: 'Complete Clara’s answer:',
    dialogue: [
      {
        speaker: 'Detective',
        text: 'Clara, you entered the hall at 4:05 p.m. Was anyone still inside with the Astrolabe?',
      },
      {
        speaker: 'Witness 3 (Clara)',
        text: 'No! By the time I opened the door, everyone ___ the room.',
        isTarget: true,
      },
    ],
    options: ['already left', 'was already leaving', 'had already left', 'has already left'],
    correctAnswer: 'had already left',
    hint: 'Everyone left BEFORE Clara opened the door ("By the time I opened...").',
    explanation:
      'Use Past Perfect ("had already left") to show that everyone departed earlier than Clara’s arrival at 4:05 p.m. "Was already leaving" would mean people were still in the doorway when she opened it.',
    chronosMessage:
      'Challenge 5 complete. All three witnesses align without a single contradiction.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 6 – THE FINAL INVESTIGATION (Mystery Reconstruction: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w2-c6-q1',
    challengeId: 'w2-c6',
    order: 1,
    tenseId: 'simple-past',
    grammarTag: 'Easy · Mystery Clue 1: First Finished Event',
    type: 'multiple-choice',
    instruction: 'Choose the right tense for the first completed step in the timeline.',
    prompt: 'Clue 1: At 3:30 p.m., the museum guard ___ the back gate and walked to his office.',
    options: ['was locking', 'locked', 'had lock', 'has locked'],
    correctAnswer: 'locked',
    hint: 'Two short finished actions happened one after another at 3:30 p.m. ("___ and walked").',
    explanation:
      'Use Simple Past ("locked") for completed actions happening one after another in a past story ("locked ... and walked").',
    chronosMessage:
      'Clue 1 secured. Now examine what was unfolding outside at 4:00 p.m.',
    xp: 35,
  },
  {
    id: 'w2-c6-q2',
    challengeId: 'w2-c6',
    order: 2,
    tenseId: 'past-continuous',
    grammarTag: 'Intermediate · Mystery Clue 2: Background Event During the Break-in',
    type: 'fill-blank',
    instruction:
      'Complete Clue 2 using Past Continuous for the weather happening outside at 4:00 p.m.',
    prompt: 'Type the Past Continuous form of "fall" (2 words):',
    contextBefore: 'Clue 2: At 4:00 p.m., while heavy rain',
    contextAfter: '(fall) outside, a strong wind blew open a high window and knocked the Astrolabe off its table!',
    acceptedAnswers: ['was falling'],
    correctAnswer: 'was falling',
    hint: '"Heavy rain" is singular/uncountable ("it"), and "while" introduces the background action.',
    explanation:
      'Use Past Continuous ("was falling") after "while" for the longer background event happening when the wind blew open the window.',
    chronosMessage:
      'So it was the storm, not a thief. One last clue stands between chaos and order.',
    xp: 40,
  },
  {
    id: 'w2-c6-q3',
    challengeId: 'w2-c6',
    order: 3,
    tenseId: 'past-perfect',
    grammarTag: 'Challenge · Mystery Clue 3: What Had Happened Before 4:05 p.m.',
    type: 'multiple-choice',
    instruction:
      'Choose the tense that explains why the Astrolabe was already on the floor when Clara arrived.',
    prompt:
      'Clue 3: So when Clara walked into the hall at 4:05 p.m., the wind ___ already ___ the Astrolabe onto the floor!',
    options: [
      'was / blowing',
      'had / blown',
      'did / blow',
      'has / blown',
    ],
    correctAnswer: 'had / blown',
    hint: 'The wind knocked it down at 4:00 p.m.—BEFORE Clara walked in at 4:05 p.m. Watch the irregular 3rd form of "blow"!',
    explanation:
      'Use Past Perfect ("had blown") because the wind knocked the machine down earlier than 4:05 p.m. ("walked into the hall"). "Blow – blew – blown" is an irregular verb!',
    chronosMessage:
      'Excellent. The Great Astrolabe is whole again, and you actually remembered how the past works.',
    xp: 45,
  },
];

export function getWorld2ChallengeQuestions(
  challengeId: string
): World2Question[] {
  return WORLD2_QUESTIONS.filter((q) => q.challengeId === challengeId).sort(
    (a, b) => a.order - b.order
  );
}
