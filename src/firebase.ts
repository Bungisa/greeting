import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { PaperRecord } from './data/curriculumData';

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  return errInfo;
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration. The client is offline.');
      return false;
    }
    return true;
  }
}

export async function signInWithGoogle(): Promise<User | null> {
  const provider = new GoogleAuthProvider();
  const cred = await signInWithPopup(auth, provider);
  if (cred.user) {
    const isBootstrappedAdmin =
      cred.user.email?.toLowerCase() === 'mohamedshabani751@gmail.com' &&
      cred.user.emailVerified;
    const userRef = doc(db, 'users', cred.user.uid);
    const displayName = (cred.user.displayName || cred.user.email || 'Elimika User').slice(0, 110);
    const email = (cred.user.email || '').slice(0, 160);
    const updatedAt = new Date().toISOString();
    try {
      const existingSnap = await getDoc(userRef);
      if (existingSnap.exists()) {
        // Preserve existing role (e.g., admin-promoted 'teacher') on repeat sign-ins
        const existingRole = existingSnap.data()?.role;
        const nextRole =
          isBootstrappedAdmin
            ? 'admin'
            : existingRole === 'teacher' || existingRole === 'admin'
            ? existingRole
            : 'student';
        await setDoc(
          userRef,
          {
            uid: cred.user.uid,
            displayName,
            email,
            role: nextRole,
            updatedAt,
          },
          { merge: true }
        );
      } else {
        await setDoc(userRef, {
          uid: cred.user.uid,
          displayName,
          email,
          role: isBootstrappedAdmin ? 'admin' : 'student',
          updatedAt,
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${cred.user.uid}`);
    }
  }
  return cred.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export function subscribeToFirebaseAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export interface MockExamAttemptCloudRecord {
  id: string;
  uid: string;
  studentName: string;
  school: string;
  cls: string;
  subject: string;
  sectionAScore: number;
  sectionBScore: number;
  sectionCScore: number;
  totalScore: number;
  nectaGrade: 'A' | 'B' | 'C' | 'D' | 'E' | 'S' | 'F';
  nectaDivision: string;
  durationSeconds: number;
  completedAt: string;
}

export interface CloudLeaderboardEntry {
  uid: string;
  studentName: string;
  school: string;
  cls: string;
  xp: number;
  mockExamsCount?: number;
  bestGrade?: string;
  updatedAt: string;
}

export async function saveCloudDocument(record: PaperRecord): Promise<boolean> {
  if (!auth.currentUser) return false;
  const docType: 'paper' | 'textbook' | 'syllabus' | 'notes' = record.isSyllabus
    ? 'syllabus'
    : record.isBook
    ? 'textbook'
    : 'paper';

  const safeDocId =
    String(record.id || `doc_${Date.now()}`)
      .replace(/[^a-zA-Z0-9_.\-]/g, '_')
      .slice(0, 140) || `doc_${Date.now()}`;
  const safePaperUrl = (record.paperUrl || record.customContent || 'https://elimika.online').slice(0, 850000);
  const payload = {
    id: safeDocId,
    cls: (record.form || 'Form 4').slice(0, 55),
    subject: (record.subject || 'Basic Mathematics').slice(0, 110),
    title: (record.title || 'Elimika Document').slice(0, 290),
    year: (record.year || '2026').slice(0, 18),
    paperUrl: safePaperUrl,
    solutionUrl: (record.answersUrl || '').slice(0, 5000),
    docType,
    uploadedBy: (auth.currentUser.email || auth.currentUser.uid).slice(0, 140),
    createdAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'documents', safeDocId), payload);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `documents/${safeDocId}`);
    return false;
  }
}

export async function deleteCloudDocument(docId: string): Promise<boolean> {
  if (!auth.currentUser) return false;
  try {
    await deleteDoc(doc(db, 'documents', docId));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `documents/${docId}`);
    return false;
  }
}

export function subscribeToCloudDocuments(onUpdate: (papers: PaperRecord[]) => void): () => void {
  const q = query(collection(db, 'documents'), orderBy('createdAt', 'desc'), limit(120));
  return onSnapshot(
    q,
    (snapshot) => {
      const records: PaperRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const isBook = d.docType === 'textbook';
        const isSyllabus = d.docType === 'syllabus';
        const isHttp = typeof d.paperUrl === 'string' && /^https?:\/\//i.test(d.paperUrl);
        return {
          id: d.id || docSnap.id,
          title: d.title || 'Attached Document',
          form: d.cls || 'Form 4',
          subject: d.subject || 'Basic Mathematics',
          year: d.year || '2026',
          category: isSyllabus ? 'TIE Syllabus' : isBook ? 'TIE Book' : 'NECTA',
          paperUrl: isHttp ? d.paperUrl : null,
          answersUrl: d.solutionUrl && /^https?:\/\//i.test(d.solutionUrl) ? d.solutionUrl : null,
          isBook,
          isSyllabus,
          customContent: !isHttp && typeof d.paperUrl === 'string' ? d.paperUrl : '',
          isUserAttached: true,
        };
      });
      onUpdate(records);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'documents');
    }
  );
}

export async function saveMockExamAttemptToCloud(
  attempt: Omit<MockExamAttemptCloudRecord, 'uid'>,
  earnedXp: number
): Promise<boolean> {
  if (!auth.currentUser) return false;
  const uid = auth.currentUser.uid;
  const fullRecord: MockExamAttemptCloudRecord = {
    ...attempt,
    uid,
    id: attempt.id.slice(0, 140),
    studentName: (attempt.studentName || auth.currentUser.displayName || 'Student').slice(0, 110),
    school: (attempt.school || 'Elimika Secondary School').slice(0, 110),
    cls: (attempt.cls || 'Form 4').slice(0, 55),
    subject: (attempt.subject || 'Basic Mathematics').slice(0, 110),
    totalScore: Math.max(0, Math.min(100, Math.round(attempt.totalScore))),
    completedAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'mockExams', fullRecord.id), fullRecord);
    await setDoc(
      doc(db, 'leaderboard', uid),
      {
        uid,
        studentName: fullRecord.studentName,
        school: fullRecord.school,
        cls: fullRecord.cls,
        xp: Math.max(0, Math.min(10000000, earnedXp)),
        bestGrade: fullRecord.nectaGrade,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `mockExams/${fullRecord.id}`);
    return false;
  }
}

export function subscribeToNationalLeaderboard(
  onUpdate: (entries: CloudLeaderboardEntry[]) => void
): () => void {
  const q = query(collection(db, 'leaderboard'), orderBy('xp', 'desc'), limit(30));
  return onSnapshot(
    q,
    (snapshot) => {
      const entries: CloudLeaderboardEntry[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          uid: d.uid || docSnap.id,
          studentName: d.studentName || 'Student',
          school: d.school || 'Elimika Secondary',
          cls: d.cls || 'Form 4',
          xp: typeof d.xp === 'number' ? d.xp : 0,
          mockExamsCount: typeof d.mockExamsCount === 'number' ? d.mockExamsCount : 1,
          bestGrade: d.bestGrade || 'A',
          updatedAt: d.updatedAt || new Date().toISOString(),
        };
      });
      onUpdate(entries);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'leaderboard');
    }
  );
}

// ==================== WRONG WAY LIVE FRIEND MULTIPLAYER ROOMS ====================
export interface WrongWayLiveRoomDoc {
  roomId: string;
  hostId: string;
  hostName: string;
  guestId: string;
  guestName: string;
  status: 'waiting' | 'playing' | 'finished';
  turnIndex: number;
  starterIndex: number;
  moveCount: number;
  p0R: number;
  p0C: number;
  p0Walls: number;
  p1R: number;
  p1C: number;
  p1Walls: number;
  wallsJson: string;
  winnerIndex: number;
  equalizerPendingIndex: number;
  updatedAt: string;
}

export function sanitizeWrongWayRoomDoc(room: WrongWayLiveRoomDoc): WrongWayLiveRoomDoc {
  const cleanRoomId = String(room.roomId || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 20);
  return {
    roomId: cleanRoomId,
    hostId: String(room.hostId || 'host').slice(0, 80),
    hostName: String(room.hostName || 'Player 1 (Cyan)').slice(0, 60),
    guestId: String(room.guestId || '').slice(0, 80),
    guestName: String(room.guestName || 'Friend (Pink)').slice(0, 60),
    status:
      room.status === 'playing' || room.status === 'finished' ? room.status : 'waiting',
    turnIndex: room.turnIndex === 1 ? 1 : 0,
    starterIndex: room.starterIndex === 1 ? 1 : 0,
    moveCount: Math.max(0, Math.min(1000, Math.round(Number(room.moveCount) || 0))),
    p0R: Math.max(0, Math.min(10, Math.round(Number(room.p0R) || 0))),
    p0C: Math.max(0, Math.min(10, Math.round(Number(room.p0C) || 0))),
    p0Walls: Math.max(0, Math.min(20, Math.round(Number(room.p0Walls) || 0))),
    p1R: Math.max(0, Math.min(10, Math.round(Number(room.p1R) || 0))),
    p1C: Math.max(0, Math.min(10, Math.round(Number(room.p1C) || 0))),
    p1Walls: Math.max(0, Math.min(20, Math.round(Number(room.p1Walls) || 0))),
    wallsJson: String(room.wallsJson || '[]').slice(0, 15000),
    winnerIndex: Math.max(-1, Math.min(2, Math.round(Number(room.winnerIndex) ?? -1))),
    equalizerPendingIndex: Math.max(
      -1,
      Math.min(1, Math.round(Number(room.equalizerPendingIndex) ?? -1))
    ),
    updatedAt: new Date().toISOString(),
  };
}

export async function saveWrongWayLiveRoomToCloud(
  room: WrongWayLiveRoomDoc
): Promise<boolean> {
  const safeRoom = sanitizeWrongWayRoomDoc(room);
  if (!safeRoom.roomId) return false;
  try {
    await setDoc(doc(db, 'wrongWayRooms', safeRoom.roomId), safeRoom);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `wrongWayRooms/${safeRoom.roomId}`);
    return false;
  }
}

export async function getWrongWayLiveRoomFromCloud(
  roomId: string
): Promise<WrongWayLiveRoomDoc | null> {
  const cleanId = String(roomId || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 20);
  if (!cleanId) return null;
  try {
    const snap = await getDoc(doc(db, 'wrongWayRooms', cleanId));
    if (!snap.exists()) return null;
    return snap.data() as WrongWayLiveRoomDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `wrongWayRooms/${cleanId}`);
    return null;
  }
}

export function subscribeToWrongWayLiveRoom(
  roomId: string,
  onUpdate: (room: WrongWayLiveRoomDoc | null) => void
): () => void {
  const cleanId = String(roomId || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 20);
  if (!cleanId) return () => {};
  return onSnapshot(
    doc(db, 'wrongWayRooms', cleanId),
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      onUpdate(snap.data() as WrongWayLiveRoomDoc);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, `wrongWayRooms/${cleanId}`);
    }
  );
}

// ==================== TEACHER MISSING 3D SIMULATION SUGGESTIONS ====================
export interface TeacherSimulationSuggestionDoc {
  id: string;
  subject: string;
  cls: string;
  topicTitle: string;
  abstractConcept: string;
  teacherName: string;
  schoolName: string;
  contactInfo?: string;
  upvotes: number;
  status: 'suggested' | 'planned' | 'in_progress' | 'built';
  createdAt: string;
}

const LOCAL_SIM_SUGGESTIONS_KEY = 'elimika_teacher_sim_suggestions_v1';

const DEFAULT_SEEDED_SUGGESTIONS: TeacherSimulationSuggestionDoc[] = [
  {
    id: 'seed_geo_soil_catena_3d',
    subject: 'Geography',
    cls: 'Form 3',
    topicTitle: '3D Soil Horizons (O-A-B-C-R) & Slope Catena Leaching',
    abstractConcept:
      'Visualize rainwater percolating down a 3D soil pit to show eluviation of minerals from Horizon A into Horizon B, plus soil catena variation from hilltop to valley bottom.',
    teacherName: 'Mwl. Juma K.',
    schoolName: 'Azania Secondary School',
    upvotes: 14,
    status: 'planned',
    createdAt: '2026-11-28T08:00:00.000Z',
  },
  {
    id: 'seed_phys_electromagnetic_induction_3d',
    subject: 'Physics',
    cls: 'Form 4',
    topicTitle: '3D Electromagnetic Induction (Faraday & Lenz Law Generator)',
    abstractConcept:
      'Let students drag a 3D bar magnet through a copper coil and rotate an AC/DC dynamo in 3D space while seeing magnetic flux lines cut the coil and deflect a galvanometer.',
    teacherName: 'Mwl. Neema M.',
    schoolName: 'Jangwani Secondary School',
    upvotes: 19,
    status: 'planned',
    createdAt: '2026-11-29T10:30:00.000Z',
  },
  {
    id: 'seed_chem_electrolysis_3d',
    subject: 'Chemistry',
    cls: 'Form 3',
    topicTitle: '3D Electrolysis Cell & Ion Migration (Copper Sulphate / Brine)',
    abstractConcept:
      'Show 3D cations and anions migrating to the cathode and anode with live half-equations, electron flow in the external wire, and copper plating thickness.',
    teacherName: 'Mwl. Baraka S.',
    schoolName: 'Ilboru Secondary School',
    upvotes: 12,
    status: 'built',
    createdAt: '2026-11-30T14:15:00.000Z',
  },
];

export function loadLocalSimulationSuggestions(): TeacherSimulationSuggestionDoc[] {
  try {
    const raw = localStorage.getItem(LOCAL_SIM_SUGGESTIONS_KEY);
    if (!raw) return DEFAULT_SEEDED_SUGGESTIONS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((item: TeacherSimulationSuggestionDoc) =>
        item.id === 'seed_chem_electrolysis_3d' ? { ...item, status: 'built' } : item
      );
    }
    return DEFAULT_SEEDED_SUGGESTIONS;
  } catch {
    return DEFAULT_SEEDED_SUGGESTIONS;
  }
}

export function saveLocalSimulationSuggestions(list: TeacherSimulationSuggestionDoc[]): void {
  try {
    localStorage.setItem(LOCAL_SIM_SUGGESTIONS_KEY, JSON.stringify(list.slice(0, 100)));
  } catch {
    // ignore storage quota errors
  }
}

export function sanitizeSimulationSuggestionDoc(
  input: Omit<TeacherSimulationSuggestionDoc, 'id' | 'upvotes' | 'status' | 'createdAt'> & {
    id?: string;
    upvotes?: number;
    status?: TeacherSimulationSuggestionDoc['status'];
    createdAt?: string;
  }
): TeacherSimulationSuggestionDoc {
  const rawId =
    input.id ||
    `sim_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const cleanId = rawId.replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 140) || `sim_${Date.now()}`;

  const docObj: TeacherSimulationSuggestionDoc = {
    id: cleanId,
    subject: String(input.subject || 'Geography').trim().slice(0, 100),
    cls: String(input.cls || 'Form 3').trim().slice(0, 60),
    topicTitle: String(input.topicTitle || '3D Concept Simulation').trim().slice(0, 200),
    abstractConcept: String(
      input.abstractConcept || '3D interactive model to help students visualize this topic.'
    )
      .trim()
      .slice(0, 1500),
    teacherName: String(input.teacherName || 'Teacher').trim().slice(0, 120),
    schoolName: String(input.schoolName || 'Tanzania Secondary School').trim().slice(0, 160),
    upvotes: Math.max(1, Math.min(100000, Math.round(Number(input.upvotes) || 1))),
    status:
      input.status === 'planned' ||
      input.status === 'in_progress' ||
      input.status === 'built'
        ? input.status
        : 'suggested',
    createdAt: input.createdAt ? String(input.createdAt).slice(0, 60) : new Date().toISOString(),
  };

  if (input.contactInfo && input.contactInfo.trim().length > 0) {
    docObj.contactInfo = input.contactInfo.trim().slice(0, 160);
  }

  return docObj;
}

export async function submitSimulationSuggestionToCloud(
  suggestion: Omit<TeacherSimulationSuggestionDoc, 'id' | 'upvotes' | 'status' | 'createdAt'>
): Promise<TeacherSimulationSuggestionDoc> {
  const safeDoc = sanitizeSimulationSuggestionDoc({
    ...suggestion,
    upvotes: 1,
    status: 'suggested',
    createdAt: new Date().toISOString(),
  });

  // Never store teacher contact PII (phone/email) on the public simulationSuggestions document
  const privateContact = safeDoc.contactInfo ? safeDoc.contactInfo.trim().slice(0, 160) : '';
  const { contactInfo: _omittedPii, ...publicSafeDoc } = safeDoc;

  // Always save locally immediately so offline teachers see their suggestion right away
  const existingLocal = loadLocalSimulationSuggestions();
  const mergedLocal = [publicSafeDoc, ...existingLocal.filter((item) => item.id !== publicSafeDoc.id)];
  saveLocalSimulationSuggestions(mergedLocal);

  try {
    await setDoc(doc(db, 'simulationSuggestions', publicSafeDoc.id), publicSafeDoc);
    if (privateContact) {
      await setDoc(doc(db, 'simulationSuggestionContacts', publicSafeDoc.id), {
        id: publicSafeDoc.id,
        teacherName: publicSafeDoc.teacherName,
        contactInfo: privateContact,
        createdAt: publicSafeDoc.createdAt,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `simulationSuggestions/${publicSafeDoc.id}`);
  }

  return publicSafeDoc;
}

export async function upvoteSimulationSuggestionInCloud(
  item: TeacherSimulationSuggestionDoc
): Promise<TeacherSimulationSuggestionDoc> {
  const updated: TeacherSimulationSuggestionDoc = {
    ...item,
    upvotes: Math.min(100000, (item.upvotes || 1) + 1),
  };

  const existingLocal = loadLocalSimulationSuggestions();
  const mergedLocal = existingLocal.map((s) => (s.id === updated.id ? updated : s));
  saveLocalSimulationSuggestions(mergedLocal);

  // Only push to Firestore if not a local-only seed
  if (!item.id.startsWith('seed_')) {
    try {
      await updateDoc(doc(db, 'simulationSuggestions', updated.id), {
        upvotes: updated.upvotes,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `simulationSuggestions/${updated.id}`);
    }
  }

  return updated;
}

export function subscribeToSimulationSuggestions(
  onUpdate: (items: TeacherSimulationSuggestionDoc[]) => void
): () => void {
  // Emit local/seeded suggestions first
  onUpdate(loadLocalSimulationSuggestions());

  const q = query(collection(db, 'simulationSuggestions'), orderBy('createdAt', 'desc'), limit(60));
  return onSnapshot(
    q,
    (snapshot) => {
      const cloudDocs: TeacherSimulationSuggestionDoc[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data() as TeacherSimulationSuggestionDoc;
        return sanitizeSimulationSuggestionDoc({
          ...d,
          id: d.id || docSnap.id,
        });
      });

      const localDocs = loadLocalSimulationSuggestions();
      const byId = new Map<string, TeacherSimulationSuggestionDoc>();
      for (const c of cloudDocs) {
        byId.set(c.id, c);
      }
      for (const l of localDocs) {
        if (!byId.has(l.id)) {
          byId.set(l.id, l);
        }
      }

      const combined = Array.from(byId.values()).sort(
        (a, b) => b.upvotes - a.upvotes || b.createdAt.localeCompare(a.createdAt)
      );
      saveLocalSimulationSuggestions(combined);
      onUpdate(combined);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'simulationSuggestions');
    }
  );
}

// ==================== PER-USER RECORDED ACTIVITY SYNC (RESUME ON SIGN-IN) ====================
export interface UserActivityCloudDoc {
  uid: string;
  activePage:
    | 'home'
    | 'papers'
    | 'books'
    | 'syllabus'
    | 'schemes'
    | 'lesson_plans'
    | 'daily_quiz'
    | 'virtual_lab'
    | 'moha'
    | 'game';
  playRoute: string;
  step: 1 | 2 | 3;
  selectedClass: string;
  selectedSubject: string;
  selectedCategory: string;
  selectedYear: string;
  homeTeacherHubOpen: boolean;
  mohaActiveClass: string;
  mohaActiveSubject: string;
  mohaViewMode: 'chat' | 'studio' | 'quiz' | 'diagram';
  booksPageLevel: 'ALL' | 'Primary' | 'Secondary' | 'Advanced';
  booksPageSelectedClass: string;
  syllabusPageLevel: 'ALL' | 'Primary' | 'Secondary' | 'Advanced';
  savedClass: string;
  themeMode: 'light' | 'dark' | 'system';
  tsSchool: string;
  tsTeacher: string;
  tsClass: string;
  tsSubject: string;
  tsTopic: string;
  tsSubTopic: string;
  simulationsTab: 'diagrams' | 'labs';
  activeDiagramPreset: string;
  lastDocId: string;
  lastDocType: '' | 'paper' | 'book' | 'syllabus';
  recentPaperIds: string[];
  mohaRecentMessages: Array<{ role: 'user' | 'ai'; text: string }>;
  updatedAt: string;
}

const VALID_ACTIVE_PAGES = new Set([
  'home',
  'papers',
  'books',
  'syllabus',
  'schemes',
  'lesson_plans',
  'daily_quiz',
  'virtual_lab',
  'moha',
  'game',
]);

const VALID_LEVELS = new Set(['ALL', 'Primary', 'Secondary', 'Advanced']);
const VALID_MOHA_MODES = new Set(['chat', 'studio', 'quiz', 'diagram']);
const VALID_THEMES = new Set(['light', 'dark', 'system']);
const VALID_DOC_TYPES = new Set(['', 'paper', 'book', 'syllabus']);

export function sanitizeUserActivityDoc(
  uid: string,
  input: Partial<UserActivityCloudDoc>
): UserActivityCloudDoc {
  const safeUid = String(uid || '').slice(0, 128);
  const rawPage = String(input.activePage || 'home');
  const activePage = (VALID_ACTIVE_PAGES.has(rawPage)
    ? rawPage
    : 'home') as UserActivityCloudDoc['activePage'];

  const rawStep = Number(input.step);
  const step: 1 | 2 | 3 = rawStep === 2 ? 2 : rawStep === 3 ? 3 : 1;

  const rawMohaMode = String(input.mohaViewMode || 'chat');
  const mohaViewMode = (VALID_MOHA_MODES.has(rawMohaMode)
    ? rawMohaMode
    : 'chat') as UserActivityCloudDoc['mohaViewMode'];

  const rawBooksLevel = String(input.booksPageLevel || 'ALL');
  const booksPageLevel = (VALID_LEVELS.has(rawBooksLevel)
    ? rawBooksLevel
    : 'ALL') as UserActivityCloudDoc['booksPageLevel'];

  const rawSyllabusLevel = String(input.syllabusPageLevel || 'ALL');
  const syllabusPageLevel = (VALID_LEVELS.has(rawSyllabusLevel)
    ? rawSyllabusLevel
    : 'ALL') as UserActivityCloudDoc['syllabusPageLevel'];

  const rawTheme = String(input.themeMode || 'system');
  const themeMode = (VALID_THEMES.has(rawTheme)
    ? rawTheme
    : 'system') as UserActivityCloudDoc['themeMode'];

  const simulationsTab: 'diagrams' | 'labs' =
    input.simulationsTab === 'labs' ? 'labs' : 'diagrams';

  const rawDocType = String(input.lastDocType || '');
  const lastDocType = (VALID_DOC_TYPES.has(rawDocType)
    ? rawDocType
    : '') as UserActivityCloudDoc['lastDocType'];

  const recentPaperIds = Array.isArray(input.recentPaperIds)
    ? input.recentPaperIds
        .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
        .map((id) => id.trim().slice(0, 150))
        .slice(0, 12)
    : [];

  const mohaRecentMessages = Array.isArray(input.mohaRecentMessages)
    ? input.mohaRecentMessages
        .filter(
          (m): m is { role: 'user' | 'ai'; text: string } =>
            Boolean(m) &&
            (m.role === 'user' || m.role === 'ai') &&
            typeof m.text === 'string' &&
            m.text.trim().length > 0
        )
        .slice(-12)
        .map((m) => ({
          role: m.role,
          text: m.text.slice(0, 1500),
        }))
    : [];

  return {
    uid: safeUid,
    activePage,
    playRoute: String(input.playRoute || 'hub').slice(0, 60),
    step,
    selectedClass: String(input.selectedClass || '').slice(0, 60),
    selectedSubject: String(input.selectedSubject || '').slice(0, 120),
    selectedCategory: String(input.selectedCategory || 'ALL').slice(0, 60),
    selectedYear: String(input.selectedYear || 'ALL').slice(0, 20),
    homeTeacherHubOpen: Boolean(input.homeTeacherHubOpen),
    mohaActiveClass: String(input.mohaActiveClass || 'Form 3').slice(0, 60),
    mohaActiveSubject: String(input.mohaActiveSubject || 'Basic Mathematics').slice(0, 120),
    mohaViewMode,
    booksPageLevel,
    booksPageSelectedClass: String(input.booksPageSelectedClass || 'ALL').slice(0, 60),
    syllabusPageLevel,
    savedClass: String(input.savedClass || '').slice(0, 60),
    themeMode,
    tsSchool: String(input.tsSchool || '').slice(0, 120),
    tsTeacher: String(input.tsTeacher || '').slice(0, 120),
    tsClass: String(input.tsClass || 'Form 3').slice(0, 60),
    tsSubject: String(input.tsSubject || 'Basic Mathematics').slice(0, 120),
    tsTopic: String(input.tsTopic || '').slice(0, 200),
    tsSubTopic: String(input.tsSubTopic || '').slice(0, 200),
    simulationsTab,
    activeDiagramPreset: String(input.activeDiagramPreset || 'physics_ohm').slice(0, 60),
    lastDocId: String(input.lastDocId || '').slice(0, 150),
    lastDocType,
    recentPaperIds,
    mohaRecentMessages,
    updatedAt: new Date().toISOString().slice(0, 60),
  };
}

export async function loadUserActivityFromCloud(
  uid: string
): Promise<UserActivityCloudDoc | null> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return null;
  try {
    const snap = await getDoc(doc(db, 'userActivity', uid));
    if (!snap.exists()) return null;
    return sanitizeUserActivityDoc(uid, snap.data() as Partial<UserActivityCloudDoc>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `userActivity/${uid}`);
    return null;
  }
}

export async function saveUserActivityToCloud(
  uid: string,
  activity: Partial<UserActivityCloudDoc>
): Promise<boolean> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return false;
  const payload = sanitizeUserActivityDoc(uid, activity);
  try {
    await setDoc(doc(db, 'userActivity', uid), payload);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `userActivity/${uid}`);
    return false;
  }
}



