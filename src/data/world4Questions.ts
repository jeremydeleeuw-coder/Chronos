import { World4Challenge, World4Question } from '../types/game';

/**
 * WORLD 4: THE TIME PARADOX — B1 Question Database
 * 6 Challenges × 3 Questions = 18 B1 Questions
 *
 * Focus: Distinguishing between Present Perfect Simple and Present Perfect Continuous,
 * including stative verbs (know, like, believe) and everyday B1 time expressions.
 */

export const WORLD4_CHALLENGES: World4Challenge[] = [
  {
    id: 'w4-c1',
    number: 1,
    title: 'Challenge 1 · Life Experiences',
    subtitle: 'Present Perfect Simple — Experiences, Results & Adverbs',
    focus: 'have / has + past participle (ever, never, already, yet)',
    description:
      'Use Present Perfect Simple to talk about life experiences and completed actions with ever, never, already, and yet.',
    chronosIntro:
      'Time is folding inside the Crystalline Citadel. Begin with Present Perfect Simple to anchor completed actions and life experiences.',
  },
  {
    id: 'w4-c2',
    number: 2,
    title: 'Challenge 2 · How Long?',
    subtitle: 'Present Perfect Continuous — Duration & Ongoing Activities',
    focus: 'have / has been + verb-ing (for, since, how long)',
    description:
      'Measure how long activities have been happening up to now using for, since, and how long.',
    chronosIntro:
      'The clocks are stretching under pressure. Use Present Perfect Continuous for activities that began earlier and still endure.',
  },
  {
    id: 'w4-c3',
    number: 3,
    title: 'Challenge 3 · Past Meets Present',
    subtitle: 'Choosing Between Simple & Continuous (Plus Stative Verbs)',
    focus: 'Completed Quantities vs. Duration & Stative Verbs',
    description:
      'Decide when to use Present Perfect Simple (results, quantities, stative verbs like know) or Continuous (ongoing effort).',
    chronosIntro:
      'Do not be careless here. Notice when a sentence counts a finished result—or uses a stative verb like "know" that refuses "-ing".',
  },
  {
    id: 'w4-c4',
    number: 4,
    title: 'Challenge 4 · Grammar Detective',
    subtitle: 'Find and Correct Common Mistakes',
    focus: 'Stative Verbs, Irregular Participles & For vs. Since',
    description:
      'Spot three common mistakes with stative verbs, irregular past participles, and "for / since", then repair each sentence.',
    chronosIntro:
      'Three citadel records are corrupted. Expose every stative verb error, broken participle, and misplaced time word.',
  },
  {
    id: 'w4-c5',
    number: 5,
    title: 'Challenge 5 · The Time Traveller’s Story',
    subtitle: 'Interactive Story: Experiences & Recent Activities',
    focus: 'Both Present Perfect Tenses in a Traveller’s Narrative',
    description:
      'A time traveller has just arrived in the present day. Complete his story using Present Perfect Simple and Continuous.',
    chronosIntro:
      'A weary traveller has crossed the portal. Piece his account together accurately—his timeline depends on it.',
  },
  {
    id: 'w4-c6',
    number: 6,
    title: 'Challenge 6 · The Ultimate Paradox',
    subtitle: 'Final Mixed Challenge Across Both Tenses',
    focus: 'Visible Results, Quantities & Stative Verb Corrections',
    description:
      'Combine everything you learned in World 4 to repair the final paradox and unlock the Final Boss!',
    chronosIntro:
      'The final paradox of the Citadel stands before you. Solve all three tests without hesitation—only then will the Core Nexus open.',
  },
];

export const WORLD4_QUESTIONS: World4Question[] = [
  // =========================================================================
  // CHALLENGE 1 – LIFE EXPERIENCES (Present Perfect Simple: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w4-c1-q1',
    challengeId: 'w4-c1',
    order: 1,
    tenseId: 'present-perfect-simple',
    grammarTag: 'Easy · Life Experience Question with "Ever"',
    type: 'multiple-choice',
    instruction: 'Choose the correct past participle to ask about a life experience.',
    prompt: 'Have you ever ___ to London?',
    options: ['been', 'went', 'be', 'going'],
    correctAnswer: 'been',
    hint: 'After "Have you ever...", use the 3rd form (past participle), not Simple Past.',
    explanation:
      'Use Present Perfect Simple ("Have you ever been...?") to ask about life experiences up to now. "Went" is Simple Past and cannot follow "have", while "be" and "going" are the wrong verb forms.',
    chronosMessage:
      'Solid opening. "Have you ever been...?" keeps travel experiences anchored to the present.',
    xp: 30,
  },
  {
    id: 'w4-c1-q2',
    challengeId: 'w4-c1',
    order: 2,
    tenseId: 'present-perfect-simple',
    grammarTag: 'Intermediate · Negative Experience with "Never"',
    type: 'multiple-choice',
    instruction: 'Choose the correct past participle of the irregular verb "eat".',
    prompt: 'I have never ___ sushi, so I’m excited to try it tonight!',
    options: ['eat', 'eaten', 'eating', 'ate'],
    correctAnswer: 'eaten',
    hint: 'Remember the 3 forms of "eat": eat – ate – ___.',
    explanation:
      'Use "have never + past participle" ("have never eaten") for an experience you have not had in your life up to now. "Ate" is Simple Past, and "eat" / "eating" do not form Present Perfect Simple.',
    chronosMessage:
      'Accurate. Irregular participles are where careless agents slip—you did not.',
    xp: 35,
  },
  {
    id: 'w4-c1-q3',
    challengeId: 'w4-c1',
    order: 3,
    tenseId: 'present-perfect-simple',
    grammarTag: 'Challenge · Questions & Negatives with "Yet" vs. "Already"',
    type: 'multiple-choice',
    instruction: 'Choose the correct time expression for a Present Perfect question.',
    prompt: 'Have you sent the birthday message to Maya ___, or did you forget?',
    options: ['already', 'yet', 'never', 'since'],
    correctAnswer: 'yet',
    hint: 'Which word goes at the end of questions to ask if an expected action has happened?',
    explanation:
      'Use "yet" at the end of Present Perfect questions ("Have you sent... yet?") and negatives. "Already" normally goes before the past participle in positive sentences ("She has already finished her homework").',
    chronosMessage:
      'Challenge 1 complete. Life experiences and completed actions are now firmly anchored.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 2 – HOW LONG? (Present Perfect Continuous: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w4-c2-q1',
    challengeId: 'w4-c2',
    order: 1,
    tenseId: 'present-perfect-continuous',
    grammarTag: 'Easy · Period of Time: "For" vs. "Since"',
    type: 'multiple-choice',
    instruction: 'Choose the correct time word for a length of time ("three years").',
    prompt: 'I have been studying English ___ three years.',
    options: ['since', 'for', 'ago', 'during'],
    correctAnswer: 'for',
    hint: '"Three years" is a total length of time, NOT a starting point.',
    explanation:
      'Use "for" with a period or length of time ("for three years", "for two hours"). Use "since" only with a starting point ("since 2023", "since Monday"), and never use "ago" with Present Perfect.',
    chronosMessage:
      'Correct. "For" measures length of time; "since" marks the exact point it began.',
    xp: 30,
  },
  {
    id: 'w4-c2-q2',
    challengeId: 'w4-c2',
    order: 2,
    tenseId: 'present-perfect-continuous',
    grammarTag: 'Intermediate · "How long" Question Auxiliary',
    type: 'multiple-choice',
    instruction: 'Choose the right helper verb to complete the Present Perfect Continuous question.',
    prompt: 'How long ___ you been waiting for the bus?',
    options: ['have', 'has', 'did', 'are'],
    correctAnswer: 'have',
    hint: 'Present Perfect Continuous questions use "have" or "has" + subject + "been" + verb-ing.',
    explanation:
      'With "you", use "have" ("How long have you been waiting?"). Use "has" only for he/she/it, and never use "did" or "are" before "been waiting".',
    chronosMessage:
      'Clean structure. Whether the bus arrives on time is another matter entirely.',
    xp: 35,
  },
  {
    id: 'w4-c2-q3',
    challengeId: 'w4-c2',
    order: 3,
    tenseId: 'present-perfect-continuous',
    grammarTag: 'Challenge · Identifying the Tense of an Ongoing Activity',
    type: 'multiple-choice',
    instruction: 'Read the sentence and identify which tense is used for this ongoing activity.',
    prompt: '“They have been playing football since 2 p.m. They are still playing.” Choose the correct tense:',
    options: [
      'Present Perfect Simple',
      'Present Perfect Continuous',
      'Simple Past',
      'Past Continuous',
    ],
    correctAnswer: 'Present Perfect Continuous',
    hint: 'Look at the structure "have + been + playing" and the meaning "started at 2 p.m. and still playing now".',
    explanation:
      'The verb "have been playing" (have + been + verb-ing) is Present Perfect Continuous. We use it for an activity that started in the past ("since 2 p.m.") and is still continuing right now.',
    chronosMessage:
      'Challenge 2 complete. You read the duration clearly.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 3 – PAST MEETS PRESENT (Simple vs. Continuous & Stative Verbs)
  // =========================================================================
  {
    id: 'w4-c3-q1',
    challengeId: 'w4-c3',
    order: 1,
    tenseId: 'present-perfect-simple',
    grammarTag: 'Easy · Completed Quantity ("Three Books")',
    type: 'multiple-choice',
    instruction: 'Choose the tense used when focusing on a completed number or quantity.',
    prompt: 'I ___ three books so far this month.',
    options: ['have read', 'have been reading', 'am reading', 'was reading'],
    correctAnswer: 'have read',
    hint: '"Three books" + "so far" shows how many books are already finished up to now.',
    explanation:
      'Use Present Perfect Simple ("have read") when a sentence tells us HOW MANY things you have completed ("three books so far"). Present Perfect Continuous ("have been reading") focuses on how long you spent reading, not a finished number.',
    chronosMessage:
      'Exact. Countable completed results always command Present Perfect Simple.',
    xp: 30,
  },
  {
    id: 'w4-c3-q2',
    challengeId: 'w4-c3',
    order: 2,
    tenseId: 'present-perfect-continuous',
    grammarTag: 'Intermediate · Ongoing Activity & Duration',
    type: 'multiple-choice',
    instruction: 'Choose the tense that emphasizes an ongoing activity lasting two hours.',
    prompt: 'She ___ on her science project for two hours without stopping, and she is still working.',
    options: ['has worked', 'has been working', 'worked', 'is going to work'],
    correctAnswer: 'has been working',
    hint: 'Focus on the continuous effort ("for two hours without stopping, and she is still working").',
    explanation:
      'Use Present Perfect Continuous ("has been working") to emphasize the ongoing activity and duration of something that started earlier and is still happening now.',
    chronosMessage:
      'Observed with precision. The continuous effort stands clear.',
    xp: 35,
  },
  {
    id: 'w4-c3-q3',
    challengeId: 'w4-c3',
    order: 3,
    tenseId: 'present-perfect-simple',
    grammarTag: 'Challenge · Stative Verb ("Know") With "Since"',
    type: 'multiple-choice',
    instruction: 'Choose the correct form of the stative verb "know".',
    prompt: 'We ___ each other since primary school.',
    options: ['have known', 'have been knowing', 'are knowing', 'knew'],
    correctAnswer: 'have known',
    hint: 'Even with "since", is "know" an action verb or a stative verb?',
    explanation:
      'Verbs of state like "know", "like", and "believe" are normally NOT used in the continuous (-ing) form. Even with "since" or "for", use Present Perfect Simple ("have known"), never "have been knowing".',
    chronosMessage:
      'Challenge 3 complete. Stative verbs refuse continuous forms—a rule you clearly respect.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 4 – GRAMMAR DETECTIVE (Find & Correct Mistakes: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w4-c4-q1',
    challengeId: 'w4-c4',
    order: 1,
    tenseId: 'present-perfect-simple',
    grammarTag: 'Easy · Detective: Stative Verb "Know" in Continuous',
    type: 'error-fix',
    instruction: 'Find the stative verb mistake and type the corrected 2-word verb phrase (or the full corrected sentence).',
    prompt: 'Correct the sentence:',
    buggySentence: 'He has been knowing Tom for years.',
    acceptedAnswers: [
      'has known',
      'he has known tom for years',
      'he has known tom for years.',
    ],
    correctAnswer: 'has known',
    hint: '"Know" is a stative verb, so it cannot take "-ing". Change "has been knowing" to Present Perfect Simple.',
    explanation:
      'Because "know" is a stative verb, we do not use it in Present Perfect Continuous. The correct form is "has known" ("He has known Tom for years.").',
    chronosMessage:
      'Corruption purged. Stative verbs like "know", "like", and "believe" belong in Simple form.',
    xp: 30,
  },
  {
    id: 'w4-c4-q2',
    challengeId: 'w4-c4',
    order: 2,
    tenseId: 'present-perfect-simple',
    grammarTag: 'Intermediate · Detective: Irregular Past Participle',
    type: 'error-fix',
    instruction: 'Find the wrong verb form and type the corrected 1-word participle (or the full corrected sentence).',
    prompt: 'Correct the sentence:',
    buggySentence: 'Have you ever went to Spain?',
    acceptedAnswers: [
      'been',
      'gone',
      'have you ever been to spain',
      'have you ever been to spain?',
      'have you ever gone to spain',
      'have you ever gone to spain?',
    ],
    correctAnswer: 'been',
    hint: 'Never use "went" (Simple Past) after "Have you ever". Which 3rd form do we use for travel experience?',
    explanation:
      'After "Have you ever...", always use the past participle "been" ("Have you ever been to Spain?"), never the Simple Past form "went".',
    chronosMessage:
      'Sharp eye. Simple Past "went" has no place after "have".',
    xp: 35,
  },
  {
    id: 'w4-c4-q3',
    challengeId: 'w4-c4',
    order: 3,
    tenseId: 'present-perfect-continuous',
    grammarTag: 'Challenge · Detective: "For" vs. "Since"',
    type: 'error-fix',
    instruction: 'Find the time-expression mistake and type the corrected 3-word phrase (or the full corrected sentence).',
    prompt: 'Correct the sentence:',
    buggySentence: 'She has been working here since five years.',
    acceptedAnswers: [
      'for five years',
      'for',
      'she has been working here for five years',
      'she has been working here for five years.',
    ],
    correctAnswer: 'for five years',
    hint: '"Five years" is a period of time, not a starting year or date!',
    explanation:
      'Use "for" with a length of time ("for five years"), not "since". Use "since" only with a specific starting point like "since 2021" or "since Monday".',
    chronosMessage:
      'Challenge 4 complete. Every paradox log in the Citadel is restored.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 5 – THE TIME TRAVELLER'S STORY (Interactive Story: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w4-c5-q1',
    challengeId: 'w4-c5',
    order: 1,
    tenseId: 'present-perfect-simple',
    grammarTag: 'Easy · Story Part 1: Traveller’s Past Experiences',
    type: 'dialogue-choice',
    instruction: 'Read the Time Traveller’s story and choose the tense for his past travel experiences.',
    prompt: 'Complete Part 1 of the story:',
    dialogue: [
      {
        speaker: 'CHRONOS',
        text: 'Welcome! You have just stepped out of the time portal into the present day. Tell us about your travels!',
      },
      {
        speaker: 'Time Traveller',
        text: 'I ___ to ancient Rome and Victorian London many times, so I have seen a lot of history!',
        isTarget: true,
      },
    ],
    options: ['have travelled', 'have been travelling', 'travel', 'was travelling'],
    correctAnswer: 'have travelled',
    hint: '"Many times" talks about completed travel experiences up to now.',
    explanation:
      'Use Present Perfect Simple ("have travelled") for repeated life experiences up to now ("many times"). Present Perfect Continuous ("have been travelling") focuses on one continuous recent journey, not separate experiences.',
    chronosMessage:
      'Part 1 verified. Now listen closely to what endured during his crossing.',
    xp: 35,
  },
  {
    id: 'w4-c5-q2',
    challengeId: 'w4-c5',
    order: 2,
    tenseId: 'present-perfect-continuous',
    grammarTag: 'Intermediate · Story Part 2: Ongoing Journey Since Morning',
    type: 'dialogue-choice',
    instruction: 'Choose the tense that describes what he has been doing recently during his journey.',
    prompt: 'Complete Part 2 of the story:',
    dialogue: [
      {
        speaker: 'CHRONOS',
        text: 'You look exhausted! What have you been doing recently to get here?',
      },
      {
        speaker: 'Time Traveller',
        text: 'My navigation clock broke, so I ___ through the time tunnel non-stop since early this morning!',
        isTarget: true,
      },
    ],
    options: ['have flown', 'have been flying', 'flew', 'fly'],
    correctAnswer: 'have been flying',
    hint: '"Look exhausted" (visible result) + "non-stop since early this morning" = ongoing activity!',
    explanation:
      'Use Present Perfect Continuous ("have been flying") for a continuous activity lasting from earlier ("since early this morning") up to now, especially when explaining why he looks exhausted.',
    chronosMessage:
      'Part 2 verified. One final line remains in the traveller’s account.',
    xp: 40,
  },
  {
    id: 'w4-c5-q3',
    challengeId: 'w4-c5',
    order: 3,
    tenseId: 'present-perfect-simple',
    grammarTag: 'Challenge · Story Part 3: Stative Verb "Believe" With "Since"',
    type: 'dialogue-choice',
    instruction: 'Complete the end of the story—remember the rule about stative verbs like "believe"!',
    prompt: 'Complete Part 3 of the story:',
    dialogue: [
      {
        speaker: 'CHRONOS',
        text: 'Don’t worry—our Time Agents are ready to repair your clock and the timeline.',
      },
      {
        speaker: 'Time Traveller',
        text: 'Thank you! I ___ in your team since the day CHRONOS first told me about you.',
        isTarget: true,
      },
    ],
    options: ['have believed', 'have been believing', 'am believing', 'believe'],
    correctAnswer: 'have believed',
    hint: '"Believe" is a stative verb (not an action). Can it take "-ing" with "since"?',
    explanation:
      '"Believe" is a stative verb, so it is normally NOT used in the continuous form. Even with "since", use Present Perfect Simple ("have believed"), never "have been believing".',
    chronosMessage:
      'Challenge 5 complete. His testimony is intact—and his trust in us justified.',
    xp: 45,
  },

  // =========================================================================
  // CHALLENGE 6 – THE ULTIMATE PARADOX (Mixed: MC + Choose Tense + Fill-Blank + Error-Fix)
  // =========================================================================
  {
    id: 'w4-c6-q1',
    challengeId: 'w4-c6',
    order: 1,
    tenseId: 'present-perfect-continuous',
    grammarTag: 'Challenge · Visible Result & Choose the Correct Tense',
    type: 'multiple-choice',
    instruction: 'Choose the correct tense to explain a visible result right now (breathing heavily).',
    prompt: '“Why are you out of breath?” — “I ___ up the stairs to catch the train!”',
    options: ['have run', 'have been running', 'ran', 'run'],
    correctAnswer: 'have been running',
    hint: 'Being out of breath right now is a visible result of a recently finished continuous activity!',
    explanation:
      'Use Present Perfect Continuous ("have been running") when a recent continuous activity explains a clear visible result right now (being out of breath). "Ran" (Simple Past) does not highlight that immediate physical effect.',
    chronosMessage:
      'Lock 1 released. Visible physical results betray recent continuous effort.',
    xp: 40,
  },
  {
    id: 'w4-c6-q2',
    challengeId: 'w4-c6',
    order: 2,
    tenseId: 'present-perfect-simple',
    grammarTag: 'Challenge · Complete the Sentence: Completed Quantity "So Far"',
    type: 'fill-blank',
    instruction: 'Complete the sentence with the correct Present Perfect form of "write" for "Leo".',
    prompt: 'Type the Present Perfect Simple form ("has" + past participle of "write", 2 words).',
    contextBefore: 'So far today, Leo',
    contextAfter: '(write) four emails to his science teacher.',
    acceptedAnswers: ['has written', "'s written"],
    correctAnswer: 'has written',
    hint: '"So far today" + "four emails" (completed quantity) = Present Perfect Simple. Remember: write – wrote – written!',
    explanation:
      'Use Present Perfect Simple ("has written") for a completed quantity up to now ("four emails so far today"). With "Leo" (he), use "has" and the irregular past participle "written".',
    chronosMessage:
      'Lock 2 released. One final correction stands between you and the Core Nexus.',
    xp: 45,
  },
  {
    id: 'w4-c6-q3',
    challengeId: 'w4-c6',
    order: 3,
    tenseId: 'present-perfect-simple',
    grammarTag: 'Challenge · Error Correction: Stative Verb "Like"',
    type: 'error-fix',
    instruction: 'Fix the stative verb mistake and type the corrected 2-word verb phrase (or the full corrected sentence).',
    prompt: 'Correct the sentence:',
    buggySentence: 'We have been liking this sci-fi game since last summer.',
    acceptedAnswers: [
      'have liked',
      'we have liked this sci-fi game since last summer',
      'we have liked this sci-fi game since last summer.',
    ],
    correctAnswer: 'have liked',
    hint: '"Like" is a stative verb (a feeling, not an activity). Change "have been liking" to Present Perfect Simple.',
    explanation:
      'Stative verbs such as "like", "know", and "believe" are normally NOT used in the continuous form. Use Present Perfect Simple ("have liked") with "since last summer".',
    chronosMessage:
      'Impressive. The Time Paradox is broken, the Time Master crest is yours—and the Final Boss awaits.',
    xp: 50,
  },
];

export function getWorld4ChallengeQuestions(
  challengeId: string
): World4Question[] {
  return WORLD4_QUESTIONS.filter((q) => q.challengeId === challengeId).sort(
    (a, b) => a.order - b.order
  );
}
