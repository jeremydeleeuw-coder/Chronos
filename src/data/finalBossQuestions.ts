import { FinalBossQuestion, FinalBossStage } from '../types/game';

/**
 * FINAL BOSS: THE LAST TIME PARADOX — B1 Question Database
 * 10 Stages × 3 Questions = 30 B1 Questions
 *
 * Difficulty progression across the 30 questions:
 *   Questions 1–10:  Easy
 *   Questions 11–20: Intermediate
 *   Questions 21–30: Challenge
 *
 * Covers all 10 target English tenses:
 *   1. Present Simple
 *   2. Present Continuous
 *   3. Simple Past
 *   4. Past Continuous
 *   5. Past Perfect Simple
 *   6. Will
 *   7. Be going to
 *   8. Present Continuous for future arrangements
 *   9. Present Perfect Simple
 *  10. Present Perfect Continuous
 */

export const FINAL_BOSS_STAGES: FinalBossStage[] = [
  {
    id: 'fb-s1',
    number: 1,
    title: 'Stage 1 · The Present Gate',
    subtitle: 'Present Simple & Present Continuous',
    focus: 'Habits, routines & actions happening right now',
    description:
      'Stabilize the present sector by separating regular habits from actions taking place right now.',
    chronosIntro:
      'Gate 1 is flickering. Prove you understand the boundary between daily routine and action happening right now.',
  },
  {
    id: 'fb-s2',
    number: 2,
    title: 'Stage 2 · The Past Gate',
    subtitle: 'Simple Past & Past Continuous',
    focus: 'Completed past actions & actions in progress in the past',
    description:
      'Separate finished past events from longer background actions that were already in progress.',
    chronosIntro:
      'Gate 2 is trapped in yesterday. Restore finished past events and ongoing background actions to their rightful places.',
  },
  {
    id: 'fb-s3',
    number: 3,
    title: 'Stage 3 · The Lost Memory',
    subtitle: 'Past Perfect Simple & Simple Past',
    focus: 'Putting earlier and later past events in the right order',
    description:
      'Identify which past action happened first before another past moment.',
    chronosIntro:
      'Memories inside Gate 3 are colliding. Use Past Perfect Simple to prove what had already occurred before.',
  },
  {
    id: 'fb-s4',
    number: 4,
    title: 'Stage 4 · The Future Gate',
    subtitle: 'Will & Be Going To',
    focus: 'Spontaneous decisions, predictions, intentions & plans',
    description:
      'Separate instant offers made right now from prior intentions and predictions backed by present evidence.',
    chronosIntro:
      'Now step into the Future Gate. Separate instant decisions with "will" from prior plans and visible signs with "be going to".',
  },
  {
    id: 'fb-s5',
    number: 5,
    title: 'Stage 5 · The Time Machine',
    subtitle: 'Present Continuous (Future), Be Going To & Will',
    focus: 'Confirmed arrangements, opinions & predictions',
    description:
      'Compare all three ways of talking about the future in realistic everyday schedules.',
    chronosIntro:
      'The Time Machine’s calendar is fractured. Distinguish fixed appointments from personal opinions and plans.',
  },
  {
    id: 'fb-s6',
    number: 6,
    title: 'Stage 6 · The Experience Room',
    subtitle: 'Present Perfect Simple',
    focus: 'Life experiences, results & actions connected to now',
    description:
      'Connect past experiences and recently completed results to the present using ever, just, and yet.',
    chronosIntro:
      'Welcome to the Experience Room. Use Present Perfect Simple to bind past experience and immediate results to the present.',
  },
  {
    id: 'fb-s7',
    number: 7,
    title: 'Stage 7 · The Time Loop',
    subtitle: 'Present Perfect Continuous & Present Perfect Simple',
    focus: 'Duration, ongoing activities, results & completed quantities',
    description:
      'Contrast ongoing duration and visible physical results against completed quantities.',
    chronosIntro:
      'Time is looping here. Separate how long an activity has continued from how much is already complete.',
  },
  {
    id: 'fb-s8',
    number: 8,
    title: 'Stage 8 · The Mixed Timeline',
    subtitle: 'All 10 Tense Forms in Context',
    focus: 'Identifying the exact tense from everyday meaning',
    description:
      'Read deeper context clues carefully and choose the only tense that fits the timeline.',
    chronosIntro:
      'Past, present, and future are colliding. Careful! One wrong tense can destroy the entire timeline.',
  },
  {
    id: 'fb-s9',
    number: 9,
    title: 'Stage 9 · The Grammar Traps',
    subtitle: 'Common Learner Mistakes Across All 10 Tenses',
    focus: 'Error correction, choosing accurate sentences & stative verbs',
    description:
      'Spot tricky learner traps with finished past times, modal verbs, and stative verbs.',
    chronosIntro:
      'Do not lower your guard, Agent. Stage 9 is built from the sharpest grammar traps across all ten tenses.',
  },
  {
    id: 'fb-s10',
    number: 10,
    title: 'Stage 10 · The Last Paradox',
    subtitle: 'The Ultimate Mixed Final Challenge',
    focus: 'Multiple Choice, Sentence Completion & Final Error Repair',
    description:
      'Lock the final three shields of CHRONOS’s central core to restore the timeline forever.',
    chronosIntro:
      'This is the final test at the Core Nexus. Seal the last three shields—and prove you are worthy to command time.',
  },
];

export const FINAL_BOSS_QUESTIONS: FinalBossQuestion[] = [
  // =========================================================================
  // STAGE 1 – THE PRESENT GATE (Q1–Q3 · Easy)
  // =========================================================================
  {
    id: 'fb-q1',
    stageId: 'fb-s1',
    globalNumber: 1,
    order: 1,
    difficulty: 'Easy',
    tenseId: 'present-simple',
    grammarTag: 'Easy · Stage 1 · Present Simple Habit',
    type: 'multiple-choice',
    instruction: 'Choose the correct Present Simple form for a daily morning routine.',
    prompt: 'Every morning before school, Maya ___ breakfast with her family.',
    options: ['eat', 'eats', 'is eating', 'ate'],
    correctAnswer: 'eats',
    hint: '"Every morning" shows a regular habit, and "Maya" is 3rd person singular (she).',
    explanation:
      'Use Present Simple ("eats") for daily habits and routines. With he/she/it ("Maya"), always add -s to the verb. "Is eating" is only for right now, not every morning.',
    chronosMessage:
      'Lock 1 secured. Daily habits answer to Present Simple without exception.',
    xp: 30,
  },
  {
    id: 'fb-q2',
    stageId: 'fb-s1',
    globalNumber: 2,
    order: 2,
    difficulty: 'Easy',
    tenseId: 'present-continuous',
    grammarTag: 'Easy · Stage 1 · Action Happening Now',
    type: 'fill-blank',
    instruction: 'Put the verb in brackets into Present Continuous for an action happening right now.',
    prompt: 'Type the Present Continuous form of "play" for "someone" (2 words).',
    contextBefore: 'Listen! Someone',
    contextAfter: '(play) the piano in the music room right now.',
    acceptedAnswers: ['is playing', "'s playing"],
    correctAnswer: 'is playing',
    hint: '"Listen!" and "right now" tell you the action is happening at this moment. "Someone" is singular.',
    explanation:
      'Use Present Continuous ("is playing") for actions happening at the moment of speaking. With singular pronouns like "someone", use "is" + verb-ing.',
    chronosMessage:
      'Attentive. Present Continuous captures what unfolds in this exact second.',
    xp: 30,
  },
  {
    id: 'fb-q3',
    stageId: 'fb-s1',
    globalNumber: 3,
    order: 3,
    difficulty: 'Easy',
    tenseId: 'present-simple',
    grammarTag: 'Easy · Stage 1 · Routine vs. Today in Dialogue',
    type: 'dialogue-choice',
    instruction: 'Complete the Time Agent’s reply about what his brother usually does.',
    prompt: 'Complete the dialogue:',
    dialogue: [
      {
        speaker: 'CHRONOS',
        text: 'What does your brother usually do after school on Tuesdays?',
      },
      {
        speaker: 'Time Agent',
        text: 'He usually ___ football at the sports club, though today he is resting at home.',
        isTarget: true,
      },
    ],
    options: ['plays', 'is playing', 'play', 'played'],
    correctAnswer: 'plays',
    hint: 'Look at "usually"—it asks about his normal weekly routine, not just today.',
    explanation:
      'Use Present Simple ("plays") with frequency adverbs like "usually" for regular habits. Remember the -s ending for "he".',
    chronosMessage:
      'Stage 1 cleared. The Present Gate stabilizes—only nine stages remain.',
    xp: 35,
  },

  // =========================================================================
  // STAGE 2 – THE PAST GATE (Q4–Q6 · Easy)
  // =========================================================================
  {
    id: 'fb-q4',
    stageId: 'fb-s2',
    globalNumber: 4,
    order: 1,
    difficulty: 'Easy',
    tenseId: 'simple-past',
    grammarTag: 'Easy · Stage 2 · Finished Past Action',
    type: 'multiple-choice',
    instruction: 'Choose the correct Simple Past verb for a finished event last weekend.',
    prompt: 'Last Saturday, my friends and I ___ a great comedy film at the cinema.',
    options: ['watch', 'watched', 'were watching', 'have watched'],
    correctAnswer: 'watched',
    hint: '"Last Saturday" is a finished time in the past. Do NOT use Present Perfect ("have watched")!',
    explanation:
      'Use Simple Past ("watched") for completed actions at a specific finished time ("Last Saturday"). Never use Present Perfect with finished past time words.',
    chronosMessage:
      'Accurate. Finished past time words demand Simple Past—never let them drift.',
    xp: 30,
  },
  {
    id: 'fb-q5',
    stageId: 'fb-s2',
    globalNumber: 5,
    order: 2,
    difficulty: 'Easy',
    tenseId: 'past-continuous',
    grammarTag: 'Easy · Stage 2 · Action in Progress at a Past Moment',
    type: 'fill-blank',
    instruction: 'Complete the sentence with Past Continuous to show what was in progress at 8 p.m.',
    prompt: 'Type the Past Continuous form of "do" for "I" (2 words).',
    contextBefore: 'At 8 p.m. yesterday evening, I',
    contextAfter: '(do) my English homework in my bedroom.',
    acceptedAnswers: ['was doing'],
    correctAnswer: 'was doing',
    hint: 'For "I" + an action already in progress at a specific past time ("At 8 p.m."), use "was" + verb-ing.',
    explanation:
      'Use Past Continuous ("was doing") to describe an activity that was already happening at a specific time in the past ("At 8 p.m. yesterday evening").',
    chronosMessage:
      'Clean execution. That evening memory stands intact.',
    xp: 30,
  },
  {
    id: 'fb-q6',
    stageId: 'fb-s2',
    globalNumber: 6,
    order: 3,
    difficulty: 'Easy',
    tenseId: 'past-continuous',
    grammarTag: 'Easy · Stage 2 · Interrupted Background Action',
    type: 'multiple-choice',
    instruction: 'Choose the correct tense for the longer background action after "While".',
    prompt: 'While Tom ___ home from school, he met his old primary school teacher.',
    options: ['walked', 'was walking', 'walks', 'had walked'],
    correctAnswer: 'was walking',
    hint: 'Which action was already in progress when Tom suddenly met his teacher?',
    explanation:
      'Use Past Continuous ("was walking") after "while" for the longer action in progress that was interrupted by a short Simple Past event ("met").',
    chronosMessage:
      'Stage 2 cleared. The Past Gate obeys your command.',
    xp: 35,
  },

  // =========================================================================
  // STAGE 3 – THE LOST MEMORY (Q7–Q9 · Easy)
  // =========================================================================
  {
    id: 'fb-q7',
    stageId: 'fb-s3',
    globalNumber: 7,
    order: 1,
    difficulty: 'Easy',
    tenseId: 'past-perfect',
    grammarTag: 'Easy · Stage 3 · Earlier Past Event',
    type: 'multiple-choice',
    instruction: 'Choose the tense that shows the train departed BEFORE we arrived.',
    prompt: 'When we arrived at the station, the 9:00 train ___ already ___.',
    options: ['was / leaving', 'had / left', 'has / left', 'did / leave'],
    correctAnswer: 'had / left',
    hint: 'The train departed earlier than our arrival in the past ("had" + past participle).',
    explanation:
      'Use Past Perfect Simple ("had already left") to show one past action happened earlier than another past event ("arrived"). "Has left" connects to the present, not the past story.',
    chronosMessage:
      'Memory restored. Earlier past events always kneel before Past Perfect Simple.',
    xp: 30,
  },
  {
    id: 'fb-q8',
    stageId: 'fb-s3',
    globalNumber: 8,
    order: 2,
    difficulty: 'Easy',
    tenseId: 'past-perfect',
    grammarTag: 'Easy · Stage 3 · Explaining a Past Reason',
    type: 'fill-blank',
    instruction: 'Use Past Perfect Simple to explain why Emma wasn’t hungry at lunchtime.',
    prompt: 'Type the Past Perfect Simple form of "eat" (2 words).',
    contextBefore: 'Emma wasn’t hungry at lunchtime because she',
    contextAfter: '(eat) a big breakfast at 9 a.m.',
    acceptedAnswers: ['had eaten', "'d eaten"],
    correctAnswer: 'had eaten',
    hint: 'She ate breakfast BEFORE lunchtime in the past. Remember: eat – ate – eaten!',
    explanation:
      'Use Past Perfect Simple ("had eaten") to explain the earlier cause of a past situation ("wasn’t hungry at lunchtime").',
    chronosMessage:
      'Exact participle. Even an ordinary breakfast reveals the order of time.',
    xp: 35,
  },
  {
    id: 'fb-q9',
    stageId: 'fb-s3',
    globalNumber: 9,
    order: 3,
    difficulty: 'Easy',
    tenseId: 'simple-past',
    grammarTag: 'Easy · Stage 3 · Sequential Past Actions',
    type: 'multiple-choice',
    instruction: 'Choose the right tense for two finished actions happening one after another.',
    prompt: 'First, Noah locked his bike outside, and then he ___ straight into the library.',
    options: ['walked', 'was walking', 'had walked', 'walks'],
    correctAnswer: 'walked',
    hint: '"First... and then..." shows two short actions happening one right after the other.',
    explanation:
      'When past events happen one after another in order ("First he locked... and then he walked..."), use Simple Past for both actions.',
    chronosMessage:
      'Stage 3 cleared. Lost memories are locked back in sequence.',
    xp: 35,
  },

  // =========================================================================
  // STAGE 4 – THE FUTURE GATE (Q10 Easy, Q11–Q12 Intermediate)
  // =========================================================================
  {
    id: 'fb-q10',
    stageId: 'fb-s4',
    globalNumber: 10,
    order: 1,
    difficulty: 'Easy',
    tenseId: 'will',
    grammarTag: 'Easy · Stage 4 · Spontaneous Offer',
    type: 'multiple-choice',
    instruction: 'Choose the form for a quick offer made right at the moment of speaking.',
    prompt: '“My backpack is really heavy!” — “Wait, I ___ it for you.”',
    options: ["'ll carry", "'m going to carry", 'carry', 'carried'],
    correctAnswer: "'ll carry",
    hint: 'You did not plan this earlier—you are offering to help right now!',
    explanation:
      'Use "will" (\'ll carry) for spontaneous offers and quick decisions made at the moment of speaking. "Be going to" is used for plans decided earlier.',
    chronosMessage:
      'Decisive. Spontaneous offers belong to "will".',
    xp: 30,
  },
  {
    id: 'fb-q11',
    stageId: 'fb-s4',
    globalNumber: 11,
    order: 2,
    difficulty: 'Intermediate',
    tenseId: 'be-going-to',
    grammarTag: 'Intermediate · Stage 4 · Prediction with Present Evidence',
    type: 'fill-blank',
    instruction: 'Complete the prediction based on clear signs you can see right now.',
    prompt: 'Type the "be going to" form of "rain" for "it" (4 words).',
    contextBefore: 'Look at those black storm clouds in the sky! It',
    contextAfter: '(rain) very soon.',
    acceptedAnswers: ['is going to rain', "'s going to rain"],
    correctAnswer: 'is going to rain',
    hint: 'You can see dark storm clouds right now—use "is going to" + base verb.',
    explanation:
      'Use "be going to" ("is going to rain") when present physical evidence (dark storm clouds) clearly shows what is about to happen.',
    chronosMessage:
      'Sharp observation. Visible storm evidence demands "be going to".',
    xp: 35,
  },
  {
    id: 'fb-q12',
    stageId: 'fb-s4',
    globalNumber: 12,
    order: 3,
    difficulty: 'Intermediate',
    tenseId: 'be-going-to',
    grammarTag: 'Intermediate · Stage 4 · Prior Intention in Dialogue',
    type: 'dialogue-choice',
    instruction: 'Choose the future form that shows a plan decided BEFORE this conversation.',
    prompt: 'Complete the Time Agent’s reply:',
    dialogue: [
      {
        speaker: 'CHRONOS',
        text: 'Why have you been saving all your pocket money?',
      },
      {
        speaker: 'Time Agent',
        text: 'I ___ a new tablet next month—I decided last week!',
        isTarget: true,
      },
    ],
    options: ["'m going to buy", "'ll buy", 'buy', 'bought'],
    correctAnswer: "'m going to buy",
    hint: '"I decided last week!" shows this is a prior intention, not an instant decision.',
    explanation:
      'Use "be going to" ("\'m going to buy") for plans and intentions that you already decided before speaking. "\'ll buy" would mean you just decided right now.',
    chronosMessage:
      'Stage 4 cleared. The Future Gate opens before you.',
    xp: 40,
  },

  // =========================================================================
  // STAGE 5 – THE TIME MACHINE (Q13–Q15 · Intermediate)
  // =========================================================================
  {
    id: 'fb-q13',
    stageId: 'fb-s5',
    globalNumber: 13,
    order: 1,
    difficulty: 'Intermediate',
    tenseId: 'present-continuous-future',
    grammarTag: 'Intermediate · Stage 5 · Confirmed Appointment',
    type: 'multiple-choice',
    instruction: 'Choose the tense for a fixed appointment at a specific future time.',
    prompt: 'I can’t come to basketball practice on Friday because I ___ the dentist at 4:30 p.m.',
    options: ['see', 'am seeing', 'will to see', 'saw'],
    correctAnswer: 'am seeing',
    hint: 'A booked appointment with an exact time ("on Friday at 4:30 p.m.") uses Present Continuous—not Present Simple!',
    explanation:
      'Use Present Continuous ("am seeing") for fixed appointments and personal arrangements with a set time. Avoid using Present Simple ("see") for a single future appointment.',
    chronosMessage:
      'Calibrated. Booked appointments belong strictly to Present Continuous.',
    xp: 35,
  },
  {
    id: 'fb-q14',
    stageId: 'fb-s5',
    globalNumber: 14,
    order: 2,
    difficulty: 'Intermediate',
    tenseId: 'will',
    grammarTag: 'Intermediate · Stage 5 · Opinion Prediction',
    type: 'fill-blank',
    instruction: 'Complete the prediction based on a personal opinion ("I think...").',
    prompt: 'Type the future form with "will" + base verb (2 words).',
    contextBefore: 'I think our school team',
    contextAfter: '(win) the final match next Saturday.',
    acceptedAnswers: ['will win', "'ll win"],
    correctAnswer: 'will win',
    hint: 'After "I think...", use "will" + base verb (no "to", no "-s").',
    explanation:
      'Use "will" ("will win") for predictions based on what you think or believe ("I think..."). Do not use Present Continuous for predicting a sports result.',
    chronosMessage:
      'Opinion prediction locked. Whether your team actually wins is beyond my jurisdiction.',
    xp: 35,
  },
  {
    id: 'fb-q15',
    stageId: 'fb-s5',
    globalNumber: 15,
    order: 3,
    difficulty: 'Intermediate',
    tenseId: 'present-continuous-future',
    grammarTag: 'Intermediate · Stage 5 · Organised Social Arrangement',
    type: 'dialogue-choice',
    instruction: 'Complete the reply about an arrangement where tickets are already bought.',
    prompt: 'Complete the dialogue:',
    dialogue: [
      {
        speaker: 'CHRONOS',
        text: 'What are your plans for tomorrow evening?',
      },
      {
        speaker: 'Time Agent',
        text: 'We’ve already got the tickets! My friends and I ___ the new science museum at 6 p.m.',
        isTarget: true,
      },
    ],
    options: ['are visiting', 'visit', 'will to visit', 'visited'],
    correctAnswer: 'are visiting',
    hint: '"We’ve already got the tickets" + "at 6 p.m." = a fixed future arrangement!',
    explanation:
      'Use Present Continuous ("are visiting") for confirmed future arrangements with other people, especially when tickets are already booked and the time is fixed.',
    chronosMessage:
      'Stage 5 cleared. All Time Machine schedules are aligned.',
    xp: 40,
  },

  // =========================================================================
  // STAGE 6 – THE EXPERIENCE ROOM (Q16–Q18 · Intermediate)
  // =========================================================================
  {
    id: 'fb-q16',
    stageId: 'fb-s6',
    globalNumber: 16,
    order: 1,
    difficulty: 'Intermediate',
    tenseId: 'present-perfect-simple',
    grammarTag: 'Intermediate · Stage 6 · Life Experience Question',
    type: 'multiple-choice',
    instruction: 'Choose the correct Present Perfect Simple question about life experience.',
    prompt: '___ you ever ___ to Scotland with your family?',
    options: ['Did / went', 'Have / been', 'Are / being', 'Had / been'],
    correctAnswer: 'Have / been',
    hint: '"Ever" asks about any time in your life up to now.',
    explanation:
      'Use Present Perfect Simple ("Have you ever been...?") to ask about life experiences up to now. "Did / went" has two past forms, and "Had / been" is Past Perfect (for before another past event).',
    chronosMessage:
      'Logged. "Have you ever been...?" bridges past experience and the present.',
    xp: 35,
  },
  {
    id: 'fb-q17',
    stageId: 'fb-s6',
    globalNumber: 17,
    order: 2,
    difficulty: 'Intermediate',
    tenseId: 'present-perfect-simple',
    grammarTag: 'Intermediate · Stage 6 · Very Recent Action with "Just"',
    type: 'fill-blank',
    instruction: 'Complete the sentence using Present Perfect Simple with "just".',
    prompt: 'Type "have just" + past participle of "find" (3 words).',
    contextBefore: 'I couldn’t find my keys—oh wait, I',
    contextAfter: '(just / find) them in my jacket pocket!',
    acceptedAnswers: ['have just found', "'ve just found"],
    correctAnswer: 'have just found',
    hint: 'Remember the 3 forms of "find": find – found – found. Put "just" between "have" and "found".',
    explanation:
      'Use Present Perfect Simple with "just" ("have just found") for something that happened a moment ago with a clear result right now.',
    chronosMessage:
      'Recovered. "Just" rests precisely between "have" and the past participle.',
    xp: 40,
  },
  {
    id: 'fb-q18',
    stageId: 'fb-s6',
    globalNumber: 18,
    order: 3,
    difficulty: 'Intermediate',
    tenseId: 'present-perfect-simple',
    grammarTag: 'Intermediate · Stage 6 · Negative with "Yet"',
    type: 'multiple-choice',
    instruction: 'Choose the correct negative Present Perfect form with "yet".',
    prompt: 'Sara is still working on her history poster; she ___ it ___.',
    options: [
      "hasn't finished / yet",
      "didn't finish / already",
      "hasn't finished / already",
      "isn't finishing / yet",
    ],
    correctAnswer: "hasn't finished / yet",
    hint: 'Which word goes at the end of a negative Present Perfect sentence to mean "until now"?',
    explanation:
      'Use "hasn\'t + past participle ... yet" ("hasn\'t finished it yet") to show that an expected action has not happened up to now. Do not use "already" in negative sentences like this.',
    chronosMessage:
      'Stage 6 cleared. The Experience Room stands balanced.',
    xp: 40,
  },

  // =========================================================================
  // STAGE 7 – THE TIME LOOP (Q19–Q20 Intermediate, Q21 Challenge)
  // =========================================================================
  {
    id: 'fb-q19',
    stageId: 'fb-s7',
    globalNumber: 19,
    order: 1,
    difficulty: 'Intermediate',
    tenseId: 'present-perfect-continuous',
    grammarTag: 'Intermediate · Stage 7 · Ongoing Duration with "For"',
    type: 'multiple-choice',
    instruction: 'Choose the tense for an activity that started 4 years ago and still continues.',
    prompt: 'Liam ___ the guitar for four years, and he still takes lessons every week.',
    options: ['plays', 'has been playing', 'played', 'was playing'],
    correctAnswer: 'has been playing',
    hint: 'He started four years ago and is STILL taking lessons now—do NOT use Present Simple ("plays")!',
    explanation:
      'Use Present Perfect Continuous ("has been playing") for an activity that started in the past ("for four years") and is still continuing now. French speakers often wrongly use Present Simple ("plays") here.',
    chronosMessage:
      'Loop steadied. Ongoing duration up to now demands Present Perfect Continuous.',
    xp: 35,
  },
  {
    id: 'fb-q20',
    stageId: 'fb-s7',
    globalNumber: 20,
    order: 2,
    difficulty: 'Intermediate',
    tenseId: 'present-perfect-simple',
    grammarTag: 'Intermediate · Stage 7 · Completed Quantity ("So Far")',
    type: 'fill-blank',
    instruction: 'Complete the sentence focusing on a completed number ("40 books so far").',
    prompt: 'Type the Present Perfect Simple form of "collect" for "our class" (2 words).',
    contextBefore: 'So far today, our class',
    contextAfter: '(collect) 40 books for the school library.',
    acceptedAnswers: ['has collected', "'s collected"],
    correctAnswer: 'has collected',
    hint: 'A completed quantity ("40 books so far") uses Present Perfect Simple ("has" + past participle).',
    explanation:
      'When focusing on HOW MANY things are completed up to now ("40 books so far"), use Present Perfect Simple ("has collected"), not Continuous ("has been collecting"). "Our class" takes singular "has".',
    chronosMessage:
      'Count verified. Completed numbers obey Present Perfect Simple.',
    xp: 40,
  },
  {
    id: 'fb-q21',
    stageId: 'fb-s7',
    globalNumber: 21,
    order: 3,
    difficulty: 'Challenge',
    tenseId: 'present-perfect-continuous',
    grammarTag: 'Challenge · Stage 7 · Identifying Tense & Visible Result',
    type: 'multiple-choice',
    instruction: 'Read the question and choose the exact tense and reason it is used.',
    prompt: '“Your trainers are covered in mud! Have you been running in the forest?” Which tense is used in the question, and why?',
    options: [
      'Present Perfect Continuous — a recent ongoing activity with a visible result now',
      'Present Perfect Simple — a finished life experience with no link to now',
      'Past Continuous — an action interrupted by another past action',
      'Present Continuous — an arrangement planned for tomorrow',
    ],
    correctAnswer:
      'Present Perfect Continuous — a recent ongoing activity with a visible result now',
    hint: 'Look at "Have you been running" and the visible present sign ("covered in mud")!',
    explanation:
      '"Have you been running" is Present Perfect Continuous (have + been + verb-ing). We use it when a recent ongoing activity explains a clear visible result in the present (muddy trainers).',
    chronosMessage:
      'Stage 7 cleared. Even the Time Loop could not hold you.',
    xp: 45,
  },

  // =========================================================================
  // STAGE 8 – THE MIXED TIMELINE (Q22–Q24 · Challenge)
  // =========================================================================
  {
    id: 'fb-q22',
    stageId: 'fb-s8',
    globalNumber: 22,
    order: 1,
    difficulty: 'Challenge',
    tenseId: 'past-perfect',
    grammarTag: 'Challenge · Stage 8 · Past Context: Realisation at School',
    type: 'multiple-choice',
    instruction: 'Understand the timeline and choose the tense for the earlier past event.',
    prompt: 'When Leo opened his backpack at school, he realised he ___ his science notebook at home.',
    options: ['was leaving', 'had left', 'has left', 'leaves'],
    correctAnswer: 'had left',
    hint: 'Leaving the notebook at home happened BEFORE Leo opened his backpack at school.',
    explanation:
      'Use Past Perfect Simple ("had left") for an action that happened earlier than another past moment ("opened his backpack"). "Has left" connects to the present, not Leo’s past school morning.',
    chronosMessage:
      'Timeline 1 restored. Past-before-past remains crystal clear.',
    xp: 45,
  },
  {
    id: 'fb-q23',
    stageId: 'fb-s8',
    globalNumber: 23,
    order: 2,
    difficulty: 'Challenge',
    tenseId: 'present-continuous-future',
    grammarTag: 'Challenge · Stage 8 · Future Context in Dialogue',
    type: 'dialogue-choice',
    instruction: 'Read the dialogue and choose the form that fits a pre-arranged meeting at 5 p.m.',
    prompt: 'Complete the Time Agent’s reply:',
    dialogue: [
      {
        speaker: 'CHRONOS',
        text: 'Can you help me test the core sensors at 5 p.m. today?',
      },
      {
        speaker: 'Time Agent',
        text: 'Sorry, I can’t! I ___ my cousin at the train station at 5 p.m.',
        isTarget: true,
      },
    ],
    options: ["'m meeting", "'ll meet", 'meet', 'met'],
    correctAnswer: "'m meeting",
    hint: '"Sorry, I can’t!" proves the meeting at 5 p.m. was already arranged earlier, not decided right now.',
    explanation:
      'Use Present Continuous ("\'m meeting") for a confirmed future arrangement with someone at a set time. "\'ll meet" would mean you just decided right now, and "meet" (Present Simple) is wrong for a personal arrangement.',
    chronosMessage:
      'Timeline 2 restored. Existing arrangements outrank "will" every time.',
    xp: 45,
  },
  {
    id: 'fb-q24',
    stageId: 'fb-s8',
    globalNumber: 24,
    order: 3,
    difficulty: 'Challenge',
    tenseId: 'present-perfect-simple',
    grammarTag: 'Challenge · Stage 8 · Identifying Tense with Stative Verb',
    type: 'multiple-choice',
    instruction: 'Read the sentence carefully and identify why Present Perfect Simple is required.',
    prompt: '“We have known each other since we were eight.” Choose the correct tense and explanation:',
    options: [
      'Present Perfect Simple — "know" is a stative verb and does not take -ing',
      'Present Perfect Continuous — "know" is an action happening for a long time',
      'Simple Past — the friendship ended when we were eight',
      'Past Perfect — we knew each other before a past event',
    ],
    correctAnswer:
      'Present Perfect Simple — "know" is a stative verb and does not take -ing',
    hint: 'Notice "have known" (have + past participle) and remember how stative verbs work!',
    explanation:
      '"Have known" is Present Perfect Simple. Even with "since", stative verbs like "know", "like", and "believe" are normally NOT used in the continuous (-ing) form.',
    chronosMessage:
      'Stage 8 cleared. Mixed timelines no longer confuse you.',
    xp: 45,
  },

  // =========================================================================
  // STAGE 9 – THE GRAMMAR TRAPS (Q25–Q27 · Challenge)
  // =========================================================================
  {
    id: 'fb-q25',
    stageId: 'fb-s9',
    globalNumber: 25,
    order: 1,
    difficulty: 'Challenge',
    tenseId: 'simple-past',
    grammarTag: 'Challenge · Stage 9 · Trap: Finished Past Time vs. Present Perfect',
    type: 'error-fix',
    instruction: 'Find the tense mistake with "last weekend" and type the corrected verb (or full corrected sentence).',
    prompt: 'Correct the sentence:',
    buggySentence: 'I have visited my grandparents in Lyon last weekend.',
    acceptedAnswers: [
      'visited',
      'i visited my grandparents in lyon last weekend',
      'i visited my grandparents in lyon last weekend.',
    ],
    correctAnswer: 'visited',
    hint: '"Last weekend" is a finished past time—we cannot use Present Perfect ("have visited") with it!',
    explanation:
      'When a sentence includes a finished past time expression like "last weekend", "yesterday", or "in 2022", you must use Simple Past ("visited"), never Present Perfect ("have visited").',
    chronosMessage:
      'Trap disarmed. Finished past time words never tolerate Present Perfect.',
    xp: 45,
  },
  {
    id: 'fb-q26',
    stageId: 'fb-s9',
    globalNumber: 26,
    order: 2,
    difficulty: 'Challenge',
    tenseId: 'will',
    grammarTag: 'Challenge · Stage 9 · Choose the Only Correct Sentence',
    type: 'multiple-choice',
    instruction: 'Inspect all four sentences closely and choose the ONLY one without any grammar mistakes.',
    prompt: 'Which sentence is 100% grammatically correct?',
    options: [
      'I promise I will call you as soon as I get home.',
      'I promise I will to call you as soon as I get home.',
      'She has been knowing her best friend for six years.',
      'Did you bought a new jacket at the mall yesterday?',
    ],
    correctAnswer: 'I promise I will call you as soon as I get home.',
    hint: 'Check each sentence for: "to" after "will", stative verbs in -ing, and past forms after "Did".',
    explanation:
      '"I promise I will call you as soon as I get home." is the only correct sentence. The other three contain common traps: "will to call" (extra "to"), "has been knowing" (stative verb in continuous), and "Did you bought" (must be "Did you buy").',
    chronosMessage:
      'Three false paths eliminated in one stroke. Impressive clarity, Agent.',
    xp: 45,
  },
  {
    id: 'fb-q27',
    stageId: 'fb-s9',
    globalNumber: 27,
    order: 3,
    difficulty: 'Challenge',
    tenseId: 'present-simple',
    grammarTag: 'Challenge · Stage 9 · Stative Verb "Understand" Right Now',
    type: 'fill-blank',
    instruction: 'Complete the sentence with the correct form of "understand" (watch out: is it a state or an action?).',
    prompt: 'Type the correct form of "understand" for "she" (1 word).',
    contextBefore: 'Right now, Maya is listening carefully to the guide, and she',
    contextAfter: '(understand) every word clearly.',
    acceptedAnswers: ['understands'],
    correctAnswer: 'understands',
    hint: 'Even with "Right now", "understand" is a stative verb—it stays in Present Simple! Don’t forget "-s" for "she".',
    explanation:
      'Even though "Right now" appears at the start, "understand" is a stative verb, so we use Present Simple ("understands") instead of Present Continuous ("is understanding").',
    chronosMessage:
      'Stage 9 cleared. Not a single trap remains standing before you.',
    xp: 50,
  },

  // =========================================================================
  // STAGE 10 – THE LAST PARADOX (Q28–Q30 · Challenge · Ultimate Climax)
  // Includes: 1 Multiple Choice + 1 Sentence Completion + 1 Error Correction
  // =========================================================================
  {
    id: 'fb-q28',
    stageId: 'fb-s10',
    globalNumber: 28,
    order: 1,
    difficulty: 'Challenge',
    tenseId: 'past-continuous',
    grammarTag: 'Challenge · Stage 10 · Shield Lock 1 (Multiple Choice)',
    type: 'multiple-choice',
    instruction: 'Restore Shield Lock 1 by choosing the right combination of Past Continuous and Past Perfect.',
    prompt: 'Shield Lock 1: While our team ___ the main portal yesterday, we discovered that someone ___ the safety code earlier!',
    options: [
      'was checking / had changed',
      'checked / was changing',
      'was checking / has changed',
      'had checked / changed',
    ],
    correctAnswer: 'was checking / had changed',
    hint: 'Checking the portal was in progress ("While..."), and changing the code happened EARLIER than "discovered"!',
    explanation:
      'Use Past Continuous ("was checking") after "While" for the longer action in progress, and Past Perfect Simple ("had changed") for the earlier event that happened before "discovered". "Has changed" connects to the present, not yesterday.',
    chronosMessage:
      'SHIELD LOCK 1 RESTORED. Two locks remain—do not falter now.',
    xp: 50,
  },
  {
    id: 'fb-q29',
    stageId: 'fb-s10',
    globalNumber: 29,
    order: 2,
    difficulty: 'Challenge',
    tenseId: 'present-perfect-continuous',
    grammarTag: 'Challenge · Stage 10 · Shield Lock 2 (Sentence Completion)',
    type: 'fill-blank',
    instruction: 'Restore Shield Lock 2 by completing the sentence for an ongoing activity all afternoon.',
    prompt: 'Type the Present Perfect Continuous form of "repair" for "we" (3 words).',
    contextBefore: 'Shield Lock 2: Look! CHRONOS’s core is finally glowing green because we',
    contextAfter: '(repair) the timeline all afternoon!',
    acceptedAnswers: ['have been repairing', "'ve been repairing"],
    correctAnswer: 'have been repairing',
    hint: '"Glowing green" (visible result right now) + "all afternoon" (ongoing activity) = Present Perfect Continuous.',
    explanation:
      'Use Present Perfect Continuous ("have been repairing") for an ongoing activity ("all afternoon") that explains a visible result right now (the core glowing green).',
    chronosMessage:
      'SHIELD LOCK 2 RESTORED. One final paradox stands between chaos and order.',
    xp: 50,
  },
  {
    id: 'fb-q30',
    stageId: 'fb-s10',
    globalNumber: 30,
    order: 3,
    difficulty: 'Challenge',
    tenseId: 'be-going-to',
    grammarTag: 'Challenge · Stage 10 · Shield Lock 3 (Final Error Correction)',
    type: 'error-fix',
    instruction: 'Repair the final paradox bug before 2086 locks! Type the corrected 4-word phrase (or full corrected sentence).',
    prompt: 'Shield Lock 3 — Correct the sentence:',
    buggySentence: 'Look at the bright golden sky—the timeline will going to survive!',
    acceptedAnswers: [
      'is going to survive',
      'look at the bright golden sky—the timeline is going to survive!',
      'look at the bright golden sky - the timeline is going to survive!',
      'the timeline is going to survive!',
      'the timeline is going to survive',
    ],
    correctAnswer: 'is going to survive',
    hint: 'Never mix "will" with "going to"! With "the timeline" (it) + clear present evidence ("Look at the bright golden sky"), use "is going to survive".',
    explanation:
      'You cannot combine "will" and "going to" together. For a prediction based on clear visible signs right now ("Look at the bright golden sky"), use "be going to": "is going to survive".',
    chronosMessage:
      'Excellent. Perhaps you are finally ready to control time. You did it! The timeline is finally restored. You have mastered all 10 English tense forms. You are officially a MASTER OF TIME!',
    xp: 60,
  },
];

export function getFinalBossStageQuestions(
  stageId: string
): FinalBossQuestion[] {
  return FINAL_BOSS_QUESTIONS.filter((q) => q.stageId === stageId).sort(
    (a, b) => a.order - b.order
  );
}
