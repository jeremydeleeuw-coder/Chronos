import { World3Challenge, World3Question } from '../types/game';

/**
 * WORLD 3: THE FUTURE ZONE — B1 Question Database
 * 6 Challenges × 3 Questions = 18 B1 Questions
 *
 * Story: Year 2086. A disaster is approaching Neo London.
 * CHRONOS has detected several possible future events, but the predictions are mixed up.
 * Time Agents must identify what will happen, what people intend to do,
 * and what arrangements have already been made.
 *
 * Each challenge follows a 3-step progression:
 *   Question 1: Easy (straightforward application of the rule)
 *   Question 2: Intermediate (simple everyday context)
 *   Question 3: Challenge (clear B1 distinction between related future forms)
 */

export const WORLD3_CHALLENGES: World3Challenge[] = [
  {
    id: 'w3-c1',
    number: 1,
    title: 'Challenge 1 · Predict the Future',
    subtitle: 'WILL — Opinions, Spontaneous Decisions & Promises',
    focus: 'Future with Will (will / won’t + base verb)',
    description:
      'Sort out quick decisions made right now, promises to friends, and predictions based on personal opinions.',
    chronosIntro:
      'Neo London’s prediction sensors are fractured. Show me whether you can separate instant decisions and promises from guesswork using "will".',
  },
  {
    id: 'w3-c2',
    number: 2,
    title: 'Challenge 2 · What’s Going to Happen?',
    subtitle: 'BE GOING TO — Plans, Intentions & Present Evidence',
    focus: 'Be Going To (am / is / are + going to + base verb)',
    description:
      'Spot intentions decided earlier and make predictions from clear physical evidence you can see right now.',
    chronosIntro:
      'Observe the warning signs before you speak. Use "be going to" for prior intentions and predictions backed by visible evidence.',
  },
  {
    id: 'w3-c3',
    number: 3,
    title: 'Challenge 3 · Future Arrangements',
    subtitle: 'Present Continuous for Fixed Plans & Appointments',
    focus: 'Present Continuous (am / is / are + verb-ing)',
    description:
      'Identify confirmed appointments, booked travel, and organised meetings with a set time and place.',
    chronosIntro:
      'Neo London’s calendars are drifting out of alignment. Fixed arrangements require Present Continuous—not casual guesswork.',
  },
  {
    id: 'w3-c4',
    number: 4,
    title: 'Challenge 4 · Future Detective',
    subtitle: 'Mixed Will, Be Going To & Present Continuous',
    focus: 'Choosing the Right Future Form by Situation',
    description:
      'Examine each everyday situation, spot common learner mistakes, and choose the future form that fits the real meaning.',
    chronosIntro:
      'Careful! One wrong tense can destroy the entire future stream. Read every clue and avoid the obvious traps.',
  },
  {
    id: 'w3-c5',
    number: 5,
    title: 'Challenge 5 · Mission Briefing',
    subtitle: 'Interactive Dialogue: CHRONOS & Time Agent',
    focus: 'All Three Future Forms in Mission Conversation',
    description:
      'Coordinate the Neo London rescue plan with CHRONOS by completing the mission briefing in natural English.',
    chronosIntro:
      'Channel open, Agent. Let us see if your command of future forms holds up under a live briefing.',
  },
  {
    id: 'w3-c6',
    number: 6,
    title: 'Challenge 6 · The Final Prediction',
    subtitle: 'Stop the Approaching Neo London Disaster',
    focus: 'Mixed Contextual Future Predictions & Rescue Actions',
    description:
      'Use all three future forms accurately under pressure to secure Neo London and stabilize the 2086 timeline.',
    chronosIntro:
      'The storm is at Neo London’s gates. Three precise decisions remain—do not hesitate now.',
  },
];

export const WORLD3_QUESTIONS: World3Question[] = [
  // =========================================================================
  // CHALLENGE 1 – PREDICT THE FUTURE (WILL: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w3-c1-q1',
    challengeId: 'w3-c1',
    order: 1,
    tenseId: 'will',
    grammarTag: 'Easy · Spontaneous Offer / Quick Decision',
    type: 'multiple-choice',
    instruction: 'Choose the best future form for an instant offer made right now.',
    prompt: '“These shopping bags are really heavy!” — “Wait, I ___ you carry them upstairs.”',
    options: ["'m helping", "'ll help", "'m going to help", 'helped'],
    correctAnswer: "'ll help",
    hint: 'Did the speaker plan this yesterday, or are they offering to help right at this moment?',
    explanation:
      'Use "will" (\'ll help) for quick decisions and spontaneous offers made at the moment of speaking. "Be going to" is for plans made earlier, and Present Continuous ("\'m helping") is for confirmed arrangements.',
    chronosMessage:
      'Decisive. Instant offers belong to "will"—never hesitate when a choice is made in the moment.',
    xp: 30,
  },
  {
    id: 'w3-c1-q2',
    challengeId: 'w3-c1',
    order: 2,
    tenseId: 'will',
    grammarTag: 'Intermediate · Promise in Negative Form',
    type: 'fill-blank',
    instruction: 'Complete the promise using the negative form of "will".',
    prompt: 'Type the negative future form (for example: "won\'t" or "will not" + base verb).',
    contextBefore: 'Don’t worry about your secret—I promise I',
    contextAfter: '(not / tell) anyone at school.',
    acceptedAnswers: ["won't tell", 'will not tell'],
    correctAnswer: "won't tell",
    hint: 'With "I promise", use "won\'t" (or "will not") + the base verb.',
    explanation:
      'Use "won\'t" ("will not") + base verb for negative promises about the future. Avoid using Present Simple ("don\'t tell") for a future promise, and never add "to" after "will".',
    chronosMessage:
      'A clean vow. A Guardian’s word holds firm—and so does "won’t".',
    xp: 35,
  },
  {
    id: 'w3-c1-q3',
    challengeId: 'w3-c1',
    order: 3,
    tenseId: 'will',
    grammarTag: 'Challenge · Opinion Prediction & Grammar Accuracy',
    type: 'multiple-choice',
    instruction: 'Choose the sentence that correctly expresses an opinion about next weekend.',
    prompt: 'Which sentence about next weekend is grammatically correct?',
    options: [
      'I think our school team will win the match on Saturday.',
      'I think our school team will to win the match on Saturday.',
      'I think our school team will wins the match on Saturday.',
      'I think our school team is winning the match on Saturday.',
    ],
    correctAnswer: 'I think our school team will win the match on Saturday.',
    hint: 'With "I think...", use "will + base verb" (no "to" and no "-s").',
    explanation:
      'Use "will + base verb" ("will win") for predictions based on personal opinions ("I think..."). Never put "to" after "will" ("will to win") or add "-s" ("will wins"). Present Continuous ("is winning") is for fixed personal arrangements, not guessing who will win a match.',
    chronosMessage:
      'Challenge 1 complete. Neo London’s prediction stream is sharpening—finally.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 2 – WHAT'S GOING TO HAPPEN? (BE GOING TO: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w3-c2-q1',
    challengeId: 'w3-c2',
    order: 1,
    tenseId: 'be-going-to',
    grammarTag: 'Easy · Prediction Based on Present Evidence',
    type: 'multiple-choice',
    instruction: 'Choose the future form used when you can see clear signs right now.',
    prompt: 'Look at those dark grey clouds over Neo London! It ___ in a few minutes.',
    options: ['will rain', 'is going to rain', 'rains', 'is raining'],
    correctAnswer: 'is going to rain',
    hint: 'You can see dark clouds in the sky right now—that is clear physical evidence!',
    explanation:
      'Use "be going to" ("is going to rain") when you predict the future from clear signs you can see right now. "Will" is for general opinions without visual evidence, and Present Continuous ("is raining") is not used for future weather predictions.',
    chronosMessage:
      'Alert eyes. When the evidence stands right before you, "be going to" is the only logical call.',
    xp: 30,
  },
  {
    id: 'w3-c2-q2',
    challengeId: 'w3-c2',
    order: 2,
    tenseId: 'be-going-to',
    grammarTag: 'Intermediate · Personal Intention (Negative)',
    type: 'fill-blank',
    instruction: 'Complete the sentence with the negative form of "be going to" for "I".',
    prompt: 'Type the negative "be going to" form using the verb in brackets.',
    contextBefore: 'I don’t have enough money saved yet, so I',
    contextAfter: '(not / buy) new trainers this weekend.',
    acceptedAnswers: ['am not going to buy', "'m not going to buy"],
    correctAnswer: 'am not going to buy',
    hint: 'Remember to include "am not" (or "\'m not") before "going to buy".',
    explanation:
      'Use "am not going to buy" ("\'m not going to buy") to talk about an intention or plan decided before speaking. Do not forget the verb "am" before "going to" (never write "I not going to buy").',
    chronosMessage:
      'Disciplined structure. Keep "am / is / are" anchored before "going to" and the future holds.',
    xp: 35,
  },
  {
    id: 'w3-c2-q3',
    challengeId: 'w3-c2',
    order: 3,
    tenseId: 'be-going-to',
    grammarTag: 'Challenge · Immediate Visual Evidence vs. Other Forms',
    type: 'multiple-choice',
    instruction: 'Look at the situation and choose the only accurate future prediction.',
    prompt: 'Watch out! Your coffee cup is right on the edge of the desk—it ___!',
    options: ['is falling', 'falls', 'is going to fall', 'will to fall'],
    correctAnswer: 'is going to fall',
    hint: 'You can see the cup almost falling right in front of you, and watch out for grammar errors in the other options.',
    explanation:
      'Use "is going to fall" for a prediction based on strong present evidence you can see right now. "Falls" is for habits, "is falling" means it is already dropping through the air, and "will to fall" is wrong because "will" never takes "to".',
    chronosMessage:
      'Challenge 2 complete. Even an ordinary coffee cup teaches you to respect "be going to".',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 3 – FUTURE ARRANGEMENTS (PRESENT CONTINUOUS: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w3-c3-q1',
    challengeId: 'w3-c3',
    order: 1,
    tenseId: 'present-continuous-future',
    grammarTag: 'Easy · Confirmed Appointment with Time',
    type: 'multiple-choice',
    instruction: 'Choose the tense for a fixed appointment that is already booked.',
    prompt: 'I can’t go to the park after school today because I ___ the dentist at 4:30 p.m.',
    options: ['see', 'am seeing', 'will to see', 'saw'],
    correctAnswer: 'am seeing',
    hint: 'This is a fixed appointment at a specific time ("today at 4:30 p.m."). Avoid Present Simple!',
    explanation:
      'Use Present Continuous ("am seeing") for fixed appointments and confirmed plans with a set time. French speakers often say "I see the dentist" using Present Simple, which is wrong for a single future appointment.',
    chronosMessage:
      'Locked on the calendar. Confirmed appointments belong to Present Continuous.',
    xp: 30,
  },
  {
    id: 'w3-c3-q2',
    challengeId: 'w3-c3',
    order: 2,
    tenseId: 'present-continuous-future',
    grammarTag: 'Intermediate · Fixed Social Arrangement',
    type: 'fill-blank',
    instruction: 'Complete the sentence with Present Continuous for an already-arranged plan.',
    prompt: 'Type the Present Continuous form of "meet" for "we" (2 words).',
    contextBefore: 'We already bought our cinema tickets—we',
    contextAfter: '(meet) Leo and Sara outside the cinema at 7 p.m. tonight.',
    acceptedAnswers: ['are meeting', "'re meeting"],
    correctAnswer: 'are meeting',
    hint: 'The tickets are bought and the time/place are fixed. Use "are" + verb-ing.',
    explanation:
      'Use Present Continuous ("are meeting") for personal arrangements with friends when the time, place, or tickets are already organised.',
    chronosMessage:
      'Precise. Fixed times and booked tickets leave no room for doubt.',
    xp: 35,
  },
  {
    id: 'w3-c3-q3',
    challengeId: 'w3-c3',
    order: 3,
    tenseId: 'present-continuous-future',
    grammarTag: 'Challenge · Asking About Future Arrangements',
    type: 'multiple-choice',
    instruction: 'Choose the natural English question to ask about someone’s plans for Friday night.',
    prompt: 'Which question naturally asks a friend about their confirmed plans for Friday night?',
    options: [
      'What do you do on Friday night?',
      'What are you doing on Friday night?',
      'What are you going to doing on Friday night?',
      'What will you to do on Friday night?',
    ],
    correctAnswer: 'What are you doing on Friday night?',
    hint: 'To ask about someone’s organised plans for a specific night, use Present Continuous.',
    explanation:
      '"What are you doing on Friday night?" uses Present Continuous to ask about confirmed future plans. "What do you do...?" asks about regular habits or someone’s job. The other two options contain form mistakes ("going to doing", "will... to do").',
    chronosMessage:
      'Challenge 3 complete. Neo London’s schedules are aligned—do not let them drift again.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 4 – FUTURE DETECTIVE (Mixed Future Forms: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w3-c4-q1',
    challengeId: 'w3-c4',
    order: 1,
    tenseId: 'will',
    grammarTag: 'Easy · Detective: Modal Verb Error Fix',
    type: 'error-fix',
    instruction: 'Spot the mistake after "will" and type ONLY the corrected 2-word verb phrase.',
    prompt: 'Fix the incorrect verb phrase:',
    buggySentence: '"Oh no, I forgot my umbrella!" — "Don’t worry, I will to share mine with you."',
    acceptedAnswers: ['will share', "'ll share"],
    correctAnswer: 'will share',
    hint: 'Never put "to" between "will" and the main verb.',
    explanation:
      'After modal verbs like "will", always use the base verb directly without "to": "will share" (or "\'ll share"). Using "to" after "will" is a very common learner mistake.',
    chronosMessage:
      'Sharp correction. Adding "to" after "will" is an amateur flaw you have now eliminated.',
    xp: 30,
  },
  {
    id: 'w3-c4-q2',
    challengeId: 'w3-c4',
    order: 2,
    tenseId: 'present-continuous-future',
    grammarTag: 'Intermediate · Detective: Confirmed Arrangement vs. Decision Now',
    type: 'multiple-choice',
    instruction: 'Read the dialogue carefully and choose the form that fits a pre-arranged plan.',
    prompt: '“Do you want to play video games at 5 p.m. today?” — “Sorry, I can’t! I ___ my cousin at the station at 5 p.m.”',
    options: ["'m meeting", "'ll meet", 'meet', 'met'],
    correctAnswer: "'m meeting",
    hint: 'Because the speaker says "Sorry, I can’t!", this meeting was already arranged earlier—not decided right now!',
    explanation:
      'Use Present Continuous ("\'m meeting") because meeting the cousin at 5 p.m. is an existing arrangement. "\'ll meet" would sound like you are deciding to meet your cousin right now, and "meet" (Present Simple) is wrong for a single future arrangement.',
    chronosMessage:
      'Exact judgement. Existing arrangements obey Present Continuous, never "will".',
    xp: 35,
  },
  {
    id: 'w3-c4-q3',
    challengeId: 'w3-c4',
    order: 3,
    tenseId: 'be-going-to',
    grammarTag: 'Challenge · Detective: Present Evidence Prediction',
    type: 'multiple-choice',
    instruction: 'Choose the form that matches a prediction based on clear danger right now.',
    prompt: 'Look at that boy riding his bike without holding the handlebars! He ___ off!',
    options: ['is falling', 'is going to fall', 'falls', 'will to fall'],
    correctAnswer: 'is going to fall',
    hint: 'You can see the danger right now ("Look at that boy...").',
    explanation:
      'Use "be going to" ("is going to fall") for a prediction based on clear present evidence you can see right now. "Is falling" means he is already in mid-air, "falls" is for regular routines, and "will to fall" is grammatically incorrect.',
    chronosMessage:
      'Challenge 4 complete. You see past the surface—rare for a rookie.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 5 – MISSION BRIEFING (CHRONOS & Time Agent: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w3-c5-q1',
    challengeId: 'w3-c5',
    order: 1,
    tenseId: 'present-continuous-future',
    grammarTag: 'Easy · Briefing: Confirmed Team Arrangement',
    type: 'dialogue-choice',
    instruction: 'Read CHRONOS’s question and complete the Time Agent’s reply about an organised meeting.',
    prompt: 'Complete the Time Agent’s reply:',
    dialogue: [
      {
        speaker: 'CHRONOS',
        text: 'Agent, our sensors show a temporal storm near Neo London. When does your team gather at Tower Station?',
      },
      {
        speaker: 'Time Agent',
        text: 'Everything is already organised. We ___ at Tower Station tomorrow at 9:00 a.m.',
        isTarget: true,
      },
    ],
    options: ['meet', 'are meeting', 'will to meet', 'met'],
    correctAnswer: 'are meeting',
    hint: '"Everything is already organised" + exact time and place ("tomorrow at 9:00 a.m.") = Present Continuous.',
    explanation:
      'Use Present Continuous ("are meeting") for a fixed arrangement with a confirmed time and place. Do not use Present Simple ("meet") for personal future appointments, and never add "to" after "will".',
    chronosMessage:
      'Confirmed at 9:00 a.m. Proceed immediately to the equipment check.',
    xp: 30,
  },
  {
    id: 'w3-c5-q2',
    challengeId: 'w3-c5',
    order: 2,
    tenseId: 'will',
    grammarTag: 'Intermediate · Briefing: Instant Decision During Conversation',
    type: 'dialogue-choice',
    instruction: 'Choose the future form that shows a sudden decision made right at this moment.',
    prompt: 'Complete the Time Agent’s quick response:',
    dialogue: [
      {
        speaker: 'CHRONOS',
        text: 'Wait—the backup battery in Sector 3 is almost empty! Someone needs to bring a spare power cell.',
      },
      {
        speaker: 'Time Agent',
        text: 'No problem! Give me two seconds—I ___ a spare power cell in my bag right now.',
        isTarget: true,
      },
    ],
    options: ["'ll pack", "'m going to pack", 'pack', 'packed'],
    correctAnswer: "'ll pack",
    hint: 'You just heard about the empty battery ("No problem! Give me two seconds—"), so you are deciding right now!',
    explanation:
      'Use "will" ("\'ll pack") for a quick decision or offer made at the exact moment of speaking. "\'m going to pack" would suggest you already knew about the problem and planned it earlier.',
    chronosMessage:
      'Swift response, Agent. Emergencies reward instant decisions with "will".',
    xp: 35,
  },
  {
    id: 'w3-c5-q3',
    challengeId: 'w3-c5',
    order: 3,
    tenseId: 'be-going-to',
    grammarTag: 'Challenge · Briefing: Visual Evidence on Live Camera',
    type: 'dialogue-choice',
    instruction: 'Choose the correct form to predict what is about to happen on the live camera.',
    prompt: 'Complete the Time Agent’s urgent warning:',
    dialogue: [
      {
        speaker: 'CHRONOS',
        text: 'Look at the live camera on Neo London Bridge! Two support cables have snapped and the metal gate is leaning forward!',
      },
      {
        speaker: 'Time Agent',
        text: 'Oh no! Look at it shaking—that heavy gate ___ into the river!',
        isTarget: true,
      },
    ],
    options: ['is going to fall', 'will fall', 'falls', 'is falling'],
    correctAnswer: 'is going to fall',
    hint: 'Two cables have already snapped and you can see the gate shaking right now—that is strong visual evidence!',
    explanation:
      'Use "be going to" ("is going to fall") when strong physical evidence right in front of you shows what is about to happen. "Will fall" is for general opinions without visual signs, "is falling" means it is already dropping, and "falls" is for habits.',
    chronosMessage:
      'Challenge 5 complete. The briefing holds—now face the approaching storm.',
    xp: 40,
  },

  // =========================================================================
  // CHALLENGE 6 – THE FINAL PREDICTION (Neo London Disaster: Easy -> Interm -> Challenge)
  // =========================================================================
  {
    id: 'w3-c6-q1',
    challengeId: 'w3-c6',
    order: 1,
    tenseId: 'be-going-to',
    grammarTag: 'Easy · Final Alert 1: Storm Evidence Over Neo London',
    type: 'multiple-choice',
    instruction: 'Read the first disaster alert and pick the form for visible weather evidence.',
    prompt: 'Alert 1: Look at the sky over Neo London—thick black clouds are gathering and lightning is flashing! A huge storm ___!',
    options: ['will to hit', 'is going to hit', 'hits', 'hit'],
    correctAnswer: 'is going to hit',
    hint: 'Thick black clouds and flashing lightning are clear present evidence!',
    explanation:
      'Use "be going to" ("is going to hit") when clear signs in the sky show that a storm is about to arrive. "Will to hit" has an extra "to", and "hits" / "hit" do not fit a future event happening soon.',
    chronosMessage:
      'Alert 1 calibrated. Now verify the engineers’ confirmed timetable.',
    xp: 35,
  },
  {
    id: 'w3-c6-q2',
    challengeId: 'w3-c6',
    order: 2,
    tenseId: 'present-continuous-future',
    grammarTag: 'Intermediate · Final Alert 2: Confirmed Rescue Schedule',
    type: 'fill-blank',
    instruction: 'Complete the confirmed schedule using Present Continuous for future arrangements.',
    prompt: 'Type the Present Continuous form of "check" for "the engineers" (2 words):',
    contextBefore: 'Alert 2: The rescue timetable is confirmed. The city engineers',
    contextAfter: '(check) the river floodgates at 6:00 a.m. tomorrow morning.',
    acceptedAnswers: ['are checking', "'re checking"],
    correctAnswer: 'are checking',
    hint: '"The rescue timetable is confirmed" + "at 6:00 a.m. tomorrow morning" = Present Continuous with "are".',
    explanation:
      'Use Present Continuous ("are checking") for confirmed plans and scheduled arrangements at a specific future time ("at 6:00 a.m. tomorrow morning"). "The city engineers" is plural, so use "are".',
    chronosMessage:
      'Alert 2 locked. One decisive move remains to protect Neo London.',
    xp: 40,
  },
  {
    id: 'w3-c6-q3',
    challengeId: 'w3-c6',
    order: 3,
    tenseId: 'will',
    grammarTag: 'Challenge · Final Alert 3: Instant Heroic Decision',
    type: 'multiple-choice',
    instruction: 'Choose the sentence that correctly expresses a sudden decision made in an emergency.',
    prompt: 'Alert 3: A warning siren rings and the vault door starts closing! What do you shout right now to save Neo London’s timeline capsule?',
    options: [
      'Hold on! I’ll grab the capsule before the door shuts!',
      'Hold on! I’m grabbing the capsule next Tuesday!',
      'Hold on! I’m going to grabbed the capsule!',
      'Hold on! I grab the capsule tomorrow morning!',
    ],
    correctAnswer: 'Hold on! I’ll grab the capsule before the door shuts!',
    hint: 'You are reacting at the exact moment of speaking ("right now"). Watch out for wrong time words and verb forms in the other choices!',
    explanation:
      'Use "will" ("I’ll grab") for a spontaneous decision made right at the moment of speaking. The other choices contain grammar errors ("going to grabbed") or meanings that do not fit an emergency happening right now ("next Tuesday", Present Simple "I grab").',
    chronosMessage:
      'Excellent. Neo London stands unbroken—perhaps you are beginning to understand the future.',
    xp: 45,
  },
];

export function getWorld3ChallengeQuestions(
  challengeId: string
): World3Question[] {
  return WORLD3_QUESTIONS.filter((q) => q.challengeId === challengeId).sort(
    (a, b) => a.order - b.order
  );
}
