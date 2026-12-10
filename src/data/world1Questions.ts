import { World1Challenge, World1Question } from '../types/game';

/**
 * WORLD 1: THE PRESENT WORLD — B1 Question Database
 * 6 Challenges × 3 Questions = 18 B1 Questions
 *
 * Each challenge follows a 3-step progression:
 *   Question 1: Easy (direct rule application)
 *   Question 2: Intermediate (simple everyday context)
 *   Question 3: Challenge (distinction between two related forms, B1 level)
 */

export const WORLD1_CHALLENGES: World1Challenge[] = [
  {
    id: 'w1-c1',
    number: 1,
    title: 'Challenge 1 · Daily Life',
    subtitle: 'Present Simple — Habits, Routines & General Facts',
    focus: 'Present Simple (Positive, Negative & Questions)',
    description:
      'Complete everyday sentences about school routines, food habits, and family schedules.',
    chronosIntro:
      'Sector 01 is slipping out of order. Show me you actually understand habits and routines before Present Simple collapses completely.',
  },
  {
    id: 'w1-c2',
    number: 2,
    title: 'Challenge 2 · Right Now!',
    subtitle: 'Present Continuous — Actions Now & Temporary Situations',
    focus: 'Present Continuous (Positive, Negative & Questions)',
    description:
      'Describe what friends and family are doing right now or only for a short time this week.',
    chronosIntro:
      'Time has started moving again—do not fall behind it. Identify what is happening right now and what is only temporary.',
  },
  {
    id: 'w1-c3',
    number: 3,
    title: "Challenge 3 · What's the Difference?",
    subtitle: 'Present Simple vs. Present Continuous in Context',
    focus: 'Everyday Meaning & Stative Verbs',
    description:
      'Read each everyday situation carefully and choose between a regular habit, a fact, or an action happening now.',
    chronosIntro:
      'Anyone can memorize a rule; few understand meaning. Decide whether each moment is a routine, a state, or happening right now.',
  },
  {
    id: 'w1-c4',
    number: 4,
    title: 'Challenge 4 · Grammar Detective',
    subtitle: 'Find and Fix Common Mistakes',
    focus: '3rd Person -s, Auxiliaries & Stative Verbs',
    description:
      'Spot one common student grammar mistake in each everyday sentence and type the correct verb.',
    chronosIntro:
      'Careless mistakes have corrupted these logs. Watch those -s endings, auxiliaries, and stative verbs—nothing escapes my notice.',
  },
  {
    id: 'w1-c5',
    number: 5,
    title: 'Challenge 5 · The Interview',
    subtitle: 'Journalist & Time Traveller Dialogue',
    focus: 'Present Tenses in Everyday Conversation',
    description:
      'Follow a friendly conversation between a journalist and a time traveller about home, travel, and food.',
    chronosIntro:
      'A visitor from another era is speaking. Listen closely and prove you can keep present forms accurate in real conversation.',
  },
  {
    id: 'w1-c6',
    number: 6,
    title: 'Challenge 6 · Final Countdown',
    subtitle: 'Timed Mixed B1 Challenge',
    focus: 'Present Simple, Present Continuous & Stative Verbs',
    description:
      'Answer three everyday grammar questions before the 90-second timer finishes to complete World 1.',
    chronosIntro:
      'Ninety seconds, three tests. Let us see if your grammar holds steady when the clock is against you.',
    timedSeconds: 90,
  },
];

export const WORLD1_QUESTIONS: World1Question[] = [
  // =========================================================================
  // CHALLENGE 1 – DAILY LIFE (Easy -> Intermediate -> Challenge)
  // =========================================================================
  {
    id: 'w1-c1-q1',
    challengeId: 'w1-c1',
    order: 1,
    tenseId: 'present-simple',
    grammarTag: 'Easy · Present Simple Routine',
    type: 'multiple-choice',
    instruction: 'Choose the correct Present Simple form for a daily routine.',
    prompt: 'Emma ___ the bus to school every morning at 7:45.',
    options: ['takes', 'is taking', 'take', 'are taking'],
    correctAnswer: 'takes',
    hint: 'The words "every morning" show a daily habit, and "Emma" is one person (she).',
    explanation:
      'We use Present Simple ("takes") for daily routines. With "she" (Emma), add -s to the verb. "Is taking" is wrong because this happens every day, not only today.',
    chronosMessage:
      'Acceptable. Emma’s morning routine is stable again—though do not expect praise for the easy ones.',
    xp: 30,
  },
  {
    id: 'w1-c1-q2',
    challengeId: 'w1-c1',
    order: 2,
    tenseId: 'present-simple',
    grammarTag: 'Intermediate · Present Simple Negative',
    type: 'fill-blank',
    instruction:
      'Complete the negative Present Simple sentence using the verb in brackets.',
    prompt: 'Type the negative verb form (for example: "doesn\'t" or "does not" + verb).',
    contextBefore: 'My brother',
    contextAfter: '(not / eat) meat because he is a vegetarian.',
    acceptedAnswers: ["doesn't eat", 'does not eat'],
    correctAnswer: "doesn't eat",
    hint: '"My brother" means "he". Which negative helper word goes with he/she/it?',
    explanation:
      'For a permanent habit or fact with "he" (my brother), use "doesn\'t" (does not) + base verb ("eat"). Never write "don\'t eat" or "doesn\'t eats".',
    chronosMessage:
      'Correct. At least you remember how third-person negatives work.',
    xp: 35,
  },
  {
    id: 'w1-c1-q3',
    challengeId: 'w1-c1',
    order: 3,
    tenseId: 'present-simple',
    grammarTag: 'Challenge · Present Simple Question',
    type: 'multiple-choice',
    instruction: 'Choose the correct question about a weekend family routine.',
    prompt: 'Which question is grammatically correct?',
    options: [
      'Does your dad cook dinner on Sundays?',
      'Does your dad cooks dinner on Sundays?',
      'Is your dad cook dinner on Sundays?',
      'Do your dad cook dinner on Sundays?',
    ],
    correctAnswer: 'Does your dad cook dinner on Sundays?',
    hint: 'In Present Simple questions with "your dad" (he), start with "Does" and keep the main verb in its base form.',
    explanation:
      'Present Simple questions use "Does + subject + base verb" ("Does your dad cook...?"). Do not add -s to "cook" because "does" already shows third person singular. "Is your dad cook" is incorrect because "is" cannot go with a base verb.',
    chronosMessage:
      'Challenge 1 secured. You survived the basics—now let us see how you handle time in motion.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 2 – RIGHT NOW! (Easy -> Intermediate -> Challenge)
  // =========================================================================
  {
    id: 'w1-c2-q1',
    challengeId: 'w1-c2',
    order: 1,
    tenseId: 'present-continuous',
    grammarTag: 'Easy · Happening Right Now',
    type: 'multiple-choice',
    instruction: 'Choose the correct Present Continuous form for an action happening now.',
    prompt: 'Listen! Our neighbours ___ loud music in their garden right now.',
    options: ['play', 'are playing', 'is playing', 'plays'],
    correctAnswer: 'are playing',
    hint: '"Listen!" and "right now" tell you it is happening at this moment, and "neighbours" is plural.',
    explanation:
      'Use Present Continuous ("are playing") for actions happening right now. Because "our neighbours" is plural (they), use "are", not "is". Present Simple ("play") is for regular habits, not what you hear right now.',
    chronosMessage:
      'Sharp observation. You matched both the live moment and plural agreement.',
    xp: 30,
  },
  {
    id: 'w1-c2-q2',
    challengeId: 'w1-c2',
    order: 2,
    tenseId: 'present-continuous',
    grammarTag: 'Intermediate · Present Continuous Negative',
    type: 'fill-blank',
    instruction:
      'Complete the negative Present Continuous sentence about what is happening right now.',
    prompt: 'Type the negative Present Continuous form of the verb in brackets.',
    contextBefore: 'I',
    contextAfter: '(not / watch) TV at the moment—I am doing my English homework.',
    acceptedAnswers: ["'m not watching", 'am not watching'],
    correctAnswer: 'am not watching',
    hint: 'Use "am not" (or "\'m not") + verb-ing after "I".',
    explanation:
      'For something happening (or not happening) at this moment with "I", use "am not watching" (or "\'m not watching"). "Don\'t watch" would describe a general habit rather than right now.',
    chronosMessage:
      'Precise. Keep your focus just as sharp on your next move.',
    xp: 35,
  },
  {
    id: 'w1-c2-q3',
    challengeId: 'w1-c2',
    order: 3,
    tenseId: 'present-continuous',
    grammarTag: 'Challenge · Temporary Holiday Situation',
    type: 'multiple-choice',
    instruction: 'Choose the verb form that describes a short temporary stay.',
    prompt:
      'My aunt usually lives in Dublin, but she ___ in a small hotel near the beach this week.',
    options: ['stays', 'is staying', 'stay', 'are staying'],
    correctAnswer: 'is staying',
    hint: 'Compare "usually lives" (her normal home) with "this week" (only for a few days).',
    explanation:
      'Use Present Continuous ("is staying") for temporary situations happening around now ("this week"). Present Simple ("stays") would suggest she lives at the hotel permanently or every week.',
    chronosMessage:
      'Challenge 2 complete. You clearly understand the line between permanent reality and temporary stays.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 3 – WHAT'S THE DIFFERENCE? (Easy -> Intermediate -> Challenge)
  // =========================================================================
  {
    id: 'w1-c3-q1',
    challengeId: 'w1-c3',
    order: 1,
    tenseId: 'present-continuous',
    grammarTag: 'Easy · Habit vs. Today',
    type: 'multiple-choice',
    instruction: 'Look at the contrast between "usually" and "today".',
    prompt:
      'Tom usually wears trainers, but today he ___ black shoes for his sister’s wedding.',
    options: ['wears', 'is wearing', 'wear', 'are wearing'],
    correctAnswer: 'is wearing',
    hint: 'Wearing black shoes is only for today’s wedding, not his everyday habit.',
    explanation:
      'We use Present Continuous ("is wearing") for a special situation today, contrasting with his usual habit ("usually wears").',
    chronosMessage:
      'Exactly right. Contrast between habit and today—do not lose that awareness.',
    xp: 30,
  },
  {
    id: 'w1-c3-q2',
    challengeId: 'w1-c3',
    order: 2,
    tenseId: 'present-simple',
    grammarTag: 'Intermediate · Regular Hobby in Context',
    type: 'multiple-choice',
    instruction: 'Read the sentence carefully and choose the tense that fits the meaning.',
    prompt:
      'Sarah loves languages, so she ___ Spanish at a club every Tuesday evening.',
    options: ['is practising', 'practises', 'practise', 'are practising'],
    correctAnswer: 'practises',
    hint: 'Is this happening only today, or is it a regular weekly hobby?',
    explanation:
      'Because Sarah goes to the club "every Tuesday evening", it is a regular routine, so use Present Simple ("practises"). Present Continuous ("is practising") would mean she is doing it right now.',
    chronosMessage:
      'Good. A weekly routine belongs to Present Simple, never a passing moment.',
    xp: 35,
  },
  {
    id: 'w1-c3-q3',
    challengeId: 'w1-c3',
    order: 3,
    tenseId: 'present-simple',
    grammarTag: 'Challenge · Stative Verb ("Think" = Opinion)',
    type: 'multiple-choice',
    instruction: 'Choose the correct form for giving a personal opinion.',
    prompt: 'I ___ this pasta tastes amazing! Who cooked dinner tonight?',
    options: ['am thinking', 'think', 'thinks', 'are thinking'],
    correctAnswer: 'think',
    hint: 'Here, "think" means "in my opinion" (a state/belief), not a physical activity.',
    explanation:
      'When "think" means having an opinion ("I think it is good"), it is a stative verb and uses Present Simple ("think"), not Present Continuous ("am thinking").',
    chronosMessage:
      'Challenge 3 cleared. Opinion verbs obey different laws, and you actually noticed.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 4 – GRAMMAR DETECTIVE (Easy -> Intermediate -> Challenge)
  // =========================================================================
  {
    id: 'w1-c4-q1',
    challengeId: 'w1-c4',
    order: 1,
    tenseId: 'present-simple',
    grammarTag: 'Easy · Detective: 3rd Person -s',
    type: 'error-fix',
    instruction:
      'Find the mistake in this sentence and type ONLY the corrected verb (1 word).',
    prompt: 'Fix the verb ending:',
    buggySentence: 'My best friend play basketball every Friday after school.',
    acceptedAnswers: ['plays'],
    correctAnswer: 'plays',
    hint: '"My best friend" is one person (he or she). What letter is missing at the end of "play"?',
    explanation:
      'With a singular subject like "My best friend" (he/she), Present Simple positive verbs need -s: "plays".',
    chronosMessage:
      'Finally—someone remembered the third-person -s. Many agents overlook the simplest detail.',
    xp: 30,
  },
  {
    id: 'w1-c4-q2',
    challengeId: 'w1-c4',
    order: 2,
    tenseId: 'present-simple',
    grammarTag: 'Intermediate · Detective: Negative Auxiliary',
    type: 'error-fix',
    instruction:
      'Fix the wrong negative helper verb and type ONLY the corrected 2-word verb phrase.',
    prompt: 'Fix the negative verb phrase:',
    buggySentence: 'Ben don’t want to go shopping with us today.',
    acceptedAnswers: ["doesn't want", 'does not want'],
    correctAnswer: "doesn't want",
    hint: '"Ben" is singular (he). Should we say "don\'t" or "doesn\'t"?',
    explanation:
      'With "he" (Ben), always use "doesn\'t" (does not) + base verb: "doesn\'t want". "Don\'t" is only for I, you, we, and they.',
    chronosMessage:
      'Corrected cleanly. Auxiliaries exist for a reason.',
    xp: 35,
  },
  {
    id: 'w1-c4-q3',
    challengeId: 'w1-c4',
    order: 3,
    tenseId: 'present-simple',
    grammarTag: 'Challenge · Detective: Stative Verb Error',
    type: 'error-fix',
    instruction:
      'Spot the stative verb mistake ("am loving") and type ONLY the corrected Present Simple verb.',
    prompt: 'Fix the stative verb mistake:',
    buggySentence: 'We are having a great time at the beach, and I am loving this warm weather!',
    acceptedAnswers: ['love', 'i love'],
    correctAnswer: 'love',
    hint: 'Feelings like "love", "like", and "hate" are stative verbs—we do not normally use -ing with them.',
    explanation:
      '"Love" is a stative verb describing a feeling, so use Present Simple ("love"), not Present Continuous ("am loving"). Note that "are having a great time" is correct because "have a great time" is an activity!',
    chronosMessage:
      'Challenge 4 resolved. You spotted the stative verb trap before it fractured the record.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 5 – THE INTERVIEW (Easy -> Intermediate -> Challenge)
  // =========================================================================
  {
    id: 'w1-c5-q1',
    challengeId: 'w1-c5',
    order: 1,
    tenseId: 'present-simple',
    grammarTag: 'Easy · Dialogue: Asking Where Someone Is From',
    type: 'dialogue-choice',
    instruction:
      'Read the interview and choose the natural verb form for the Journalist’s question.',
    prompt: 'Complete the Journalist’s question:',
    dialogue: [
      {
        speaker: 'Journalist',
        text: 'Welcome to our town! First, where ___ you ___ from?',
        isTarget: true,
      },
      {
        speaker: 'Time Traveller',
        text: 'I come from a small city far in the future!',
      },
    ],
    options: ['are / coming', 'do / come', 'does / come', 'is / coming'],
    correctAnswer: 'do / come',
    hint: 'Look at the reply ("I come from..."). Asking about someone’s home is a permanent fact.',
    explanation:
      'We use Present Simple ("Where do you come from?") to ask about a permanent fact like someone’s hometown or country. "Does" is wrong because the subject is "you".',
    chronosMessage:
      'Correct. Permanent origins never bend to continuous forms.',
    xp: 30,
  },
  {
    id: 'w1-c5-q2',
    challengeId: 'w1-c5',
    order: 2,
    tenseId: 'present-continuous',
    grammarTag: 'Intermediate · Dialogue: Temporary Stay',
    type: 'dialogue-choice',
    instruction:
      'Choose the best verb form for a short temporary stay in town.',
    prompt: 'Complete the Time Traveller’s answer:',
    dialogue: [
      {
        speaker: 'Journalist',
        text: 'Where are you sleeping while your time machine is in the garage?',
      },
      {
        speaker: 'Time Traveller',
        text: 'I ___ with a friendly family near the train station for a few days.',
        isTarget: true,
      },
    ],
    options: ['stay', 'stays', 'am staying', 'am stay'],
    correctAnswer: 'am staying',
    hint: 'Notice "for a few days"—this is only a temporary visit, not her permanent home.',
    explanation:
      'Use Present Continuous ("am staying") for temporary places you are living or staying for a few days. "Stay" (Present Simple) is for permanent habits; "am stay" is missing -ing.',
    chronosMessage:
      'Well judged. Temporary visits always belong to Present Continuous.',
    xp: 35,
  },
  {
    id: 'w1-c5-q3',
    challengeId: 'w1-c5',
    order: 3,
    tenseId: 'present-simple',
    grammarTag: 'Challenge · Dialogue: Stative Verb & Action Happening Now',
    type: 'dialogue-choice',
    instruction:
      'Choose the pair of verbs that completes both parts of the sentence accurately.',
    prompt: 'Complete the Time Traveller’s final comment:',
    dialogue: [
      {
        speaker: 'Journalist',
        text: 'What do you think of life in our time?',
      },
      {
        speaker: 'Time Traveller',
        text: 'Well, I ___ (not / understand) social media yet, but right now I ___ (try) fresh pizza for the first time and it’s delicious!',
        isTarget: true,
      },
    ],
    options: [
      "am not understanding / try",
      "don't understand / am trying",
      "doesn't understand / am trying",
      "don't understand / try",
    ],
    correctAnswer: "don't understand / am trying",
    hint: '"Understand" is a stative verb (use Present Simple). "Right now" with "try" describes an action happening at this moment.',
    explanation:
      '"Understand" is a stative verb, so it uses Present Simple negative ("don\'t understand"), not "-ing". The second verb happens "right now", so it uses Present Continuous ("am trying").',
    chronosMessage:
      'Challenge 5 complete. Perhaps you do pay attention when two tenses appear together.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 6 – FINAL COUNTDOWN (Easy -> Intermediate -> Challenge, 90s)
  // =========================================================================
  {
    id: 'w1-c6-q1',
    challengeId: 'w1-c6',
    order: 1,
    tenseId: 'present-continuous',
    grammarTag: 'Easy · Action Happening Now',
    type: 'multiple-choice',
    instruction: 'Choose the right tense for a restaurant scene happening right now.',
    prompt: 'Put your phone away! The waiter ___ with our food right now.',
    options: ['comes', 'is coming', 'come', 'are coming'],
    correctAnswer: 'is coming',
    hint: '"Right now" tells you it is happening at this very second, and "the waiter" is one person.',
    explanation:
      'Use Present Continuous ("is coming") for an action happening at the moment of speaking. "Comes" would describe a regular routine, not right now.',
    chronosMessage:
      'First signal locked. Keep moving—the clock shows no mercy.',
    xp: 35,
  },
  {
    id: 'w1-c6-q2',
    challengeId: 'w1-c6',
    order: 2,
    tenseId: 'present-simple',
    grammarTag: 'Intermediate · Routine & Stative "Have"',
    type: 'multiple-choice',
    instruction: 'Choose the correct negative form for Mia’s usual Saturday schedule.',
    prompt:
      'On Saturday mornings, Mia usually helps her parents at their bakery, so she ___ free time until 2 p.m.',
    options: ["isn't having", "doesn't have", "don't have", "aren't having"],
    correctAnswer: "doesn't have",
    hint: 'This is her regular Saturday routine, and "have" means possession ("have free time").',
    explanation:
      'Both the regular routine ("On Saturday mornings") and the stative meaning of "have" (possessing free time) require Present Simple: "doesn\'t have". "Isn\'t having" is wrong for possession.',
    chronosMessage:
      'Two secured. One misstep now wastes all your speed—read the final clue carefully.',
    xp: 40,
  },
  {
    id: 'w1-c6-q3',
    challengeId: 'w1-c6',
    order: 3,
    tenseId: 'present-simple',
    grammarTag: 'Challenge · Stative Verb ("Need") in a Live Context',
    type: 'fill-blank',
    instruction:
      'Complete the sentence with the correct form of "need". Watch out: is "need" an action or a state?',
    prompt: 'Type the correct form of "need" (1 word):',
    contextBefore: 'Paul',
    contextAfter: '(need) a new laptop because his old one is broken—he is comparing prices online right now.',
    acceptedAnswers: ['needs'],
    correctAnswer: 'needs',
    hint: 'Even though Paul is comparing prices right now, "need" is a stative verb. Check the singular subject "Paul"!',
    explanation:
      '"Need" is a stative verb, so we do not normally say "is needing". With the singular subject "Paul" (he), use Present Simple: "needs".',
    chronosMessage:
      'Impressive. The Present World is stabilized—though remember, the Past will not be so forgiving.',
    xp: 45,
  },
];

export function getChallengeQuestions(challengeId: string): World1Question[] {
  return WORLD1_QUESTIONS.filter((q) => q.challengeId === challengeId).sort(
    (a, b) => a.order - b.order
  );
}
