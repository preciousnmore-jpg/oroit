// src/services/firestoreService.ts
// Firestore 읽기/쓰기를 한 곳에서 관리하여 유지보수를 쉽게 합니다.

import { db } from './firebaseConfig';
import { 
  doc, setDoc, getDoc, getDocs, 
  collection, query, where, orderBy, 
  addDoc, serverTimestamp
} from 'firebase/firestore';

// ──────────────────────────────────────────
// 사용자 관련
// ──────────────────────────────────────────

/** 선생님이 학생을 등록할 때 Firestore에 학생 정보를 저장 */
export async function registerStudent(teacherUid: string, studentEmail: string) {
  const studentRef = doc(db, 'students', studentEmail);
  await setDoc(studentRef, {
    email: studentEmail,
    teacherId: teacherUid,
    role: 'student',
    status: 'invited', // invited → active (학생이 링크 클릭 후)
    createdAt: new Date().toISOString()
  });
}

/** 선생님의 학생 목록 가져오기 */
export async function getStudentsByTeacher(teacherUid: string) {
  const q = query(
    collection(db, 'students'),
    where('teacherId', '==', teacherUid)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

/** 학생 상태를 active로 변경 (링크 클릭 후) */
export async function activateStudent(studentEmail: string) {
  const studentRef = doc(db, 'students', studentEmail);
  await setDoc(studentRef, { status: 'active' }, { merge: true });
}

// ──────────────────────────────────────────
// 세션 기록 관련
// ──────────────────────────────────────────

interface SessionData {
  studentUid: string;
  date: string;           // YYYY-MM-DD
  playTimeSetting: number; // 설정한 시간 (분)
  totalSeconds: number;    // 실제 진행 시간 (초)
  onTaskSeconds: number;   // 집중한 시간 (초)
  otrScore: number;        // 집중도 (%)
  offTaskCount: number;    // 이탈 횟수
}

/** 세션 결과를 Firestore에 저장 */
export async function saveSessionResult(data: SessionData) {
  await addDoc(collection(db, 'sessions'), {
    ...data,
    createdAt: new Date().toISOString()
  });
}

/** 특정 학생의 세션 기록 가져오기 (날짜 내림차순) */
export async function getSessionsByStudent(studentUid: string) {
  const q = query(
    collection(db, 'sessions'),
    where('studentUid', '==', studentUid),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

/** 학생 특정 날짜 세션 기록 가져오기 */
export async function getSessionsByDate(studentUid: string, date: string) {
  const q = query(
    collection(db, 'sessions'),
    where('studentUid', '==', studentUid),
    where('date', '==', date)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

// ──────────────────────────────────────────
// 설정 관련 (선생님 허용 URL 등)
// ──────────────────────────────────────────

/** 학생 정보(teacherId 포함) 가져오기 */
export async function getStudentInfo(email: string) {
  const studentRef = doc(db, 'students', email);
  const snap = await getDoc(studentRef);
  if (snap.exists()) {
    return { id: snap.id, ...snap.data() } as { id: string; teacherId?: string; [key: string]: any };
  }
  return null;
}

/** 선생님 설정(허용 URL) 저장 */
export async function saveTeacherSettings(teacherUid: string, allowedUrls: string[]) {
  const settingsRef = doc(db, 'settings', teacherUid);
  await setDoc(settingsRef, { allowedUrls }, { merge: true });
}

/** 선생님 설정 가져오기 */
export async function getTeacherSettings(teacherUid: string) {
  const settingsRef = doc(db, 'settings', teacherUid);
  const snap = await getDoc(settingsRef);
  if (snap.exists()) {
    return snap.data().allowedUrls || null;
  }
  return null;
}
