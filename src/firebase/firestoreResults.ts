import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  addDoc,
  collection,
  getFirestore,
  serverTimestamp,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCoeDtlRzyNrO9xiKfs3lZmX-YAY60bUfI',
  authDomain: 'tense-quest-4a2a1.firebaseapp.com',
  projectId: 'tense-quest-4a2a1',
  storageBucket: 'tense-quest-4a2a1.firebasestorage.app',
  messagingSenderId: '33416372200',
  appId: '1:33416372200:web:a297c847886d08a1e4ce5d',
  measurementId: 'G-BSSBEKLQJM',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);

export interface GameResultRecordInput {
  firstName: string;
  studentClass: string;
  score: number;
  totalQuestions: number;
  mission?: string;
}

export async function saveResultToFirestore(
  input: GameResultRecordInput
): Promise<void> {
  const prenom = input.firstName.trim().slice(0, 40) || 'Time Agent';
  const classe = input.studentClass.trim().slice(0, 24) || 'N/A';
  const nombreQuestions = Math.max(1, Math.round(input.totalQuestions));
  const score = Math.max(0, Math.min(nombreQuestions, Math.round(input.score)));
  const mission = input.mission?.trim().slice(0, 80);

  try {
    await addDoc(collection(db, 'resultats'), {
      prenom,
      classe,
      score,
      nombreQuestions,
      date: serverTimestamp(),
      dateIso: new Date().toISOString(),
      ...(mission ? { mission } : {}),
    });
  } catch (err) {
    console.warn('Unable to save result to Firestore:', err);
  }
}
