import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../firebase';
import {
  DEFAULT_ADVISOR,
  DEFAULT_CUSTOM_FIELD_DEFS,
  DEFAULT_DEPARTMENT,
  DEFAULT_SECTION,
  INITIAL_STUDENTS,
} from '../data/seedStudents';
import {
  FIELD_LIMITS,
  sanitizeStudentPayload,
  type CustomFieldDef,
  type Student,
  type StudentFormData,
} from '../types';

export interface RosterStore {
  user: User | null;
  authReady: boolean;
  syncing: boolean;
  authError: string | null;
  students: Student[];
  customFieldDefs: CustomFieldDef[];
  department: string;
  section: string;
  advisorName: string;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  saveStudent: (data: StudentFormData, editingId?: string | null) => Promise<Student>;
  deleteStudent: (studentId: string) => Promise<void>;
  addCustomField: (label: string) => Promise<CustomFieldDef | null>;
}

function docToStudent(id: string, raw: Record<string, unknown>): Student {
  return {
    id,
    ownerId: String(raw.ownerId ?? ''),
    studentUid: String(raw.studentUid ?? ''),
    name: String(raw.name ?? ''),
    regNo: String(raw.regNo ?? ''),
    rollNo: String(raw.rollNo ?? ''),
    mobile: String(raw.mobile ?? ''),
    parentMobile: String(raw.parentMobile ?? ''),
    address: String(raw.address ?? ''),
    stayType: raw.stayType === 'Hosteller' ? 'Hosteller' : 'Day scholar',
    usesBus: Boolean(raw.usesBus),
    busOrHostel: String(raw.busOrHostel ?? ''),
    sem: String(raw.sem ?? 'Sem V'),
    cgpa: String(raw.cgpa ?? ''),
    arrears: Number(raw.arrears ?? 0),
    school12: String(raw.school12 ?? ''),
    board12: String(raw.board12 ?? ''),
    year12: String(raw.year12 ?? ''),
    score12: String(raw.score12 ?? ''),
    school10: String(raw.school10 ?? ''),
    board10: String(raw.board10 ?? ''),
    year10: String(raw.year10 ?? ''),
    score10: String(raw.score10 ?? ''),
    photo: String(raw.photo ?? ''),
    customValues:
      raw.customValues && typeof raw.customValues === 'object'
        ? (raw.customValues as Record<string, string>)
        : {},
  };
}

export function useRosterStore(): RosterStore {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [customFieldDefs, setCustomFieldDefs] = useState<CustomFieldDef[]>(
    DEFAULT_CUSTOM_FIELD_DEFS
  );
  const [department, setDepartment] = useState(DEFAULT_DEPARTMENT);
  const [section, setSection] = useState(DEFAULT_SECTION);
  const [advisorName, setAdvisorName] = useState(DEFAULT_ADVISOR);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setStudents(INITIAL_STUDENTS);
        setCustomFieldDefs(DEFAULT_CUSTOM_FIELD_DEFS);
        setDepartment(DEFAULT_DEPARTMENT);
        setSection(DEFAULT_SECTION);
        setAdvisorName(DEFAULT_ADVISOR);
      }
    });
    return unsubscribe;
  }, []);

  const uid = user?.uid ?? null;

  // Bootstrap workspace sentinel once per signed-in user and subscribe to Firestore data
  useEffect(() => {
    if (!authReady || !uid) return;

    let cancelled = false;
    let unsubStudents: (() => void) | undefined;
    let unsubWorkspace: (() => void) | undefined;

    async function initWorkspaceAndSubscribe(currentUid: string) {
      setSyncing(true);
      const workspacePath = `workspaces/${currentUid}`;
      const workspaceRef = doc(db, 'workspaces', currentUid);

      try {
        const snap = await getDoc(workspaceRef);
        if (cancelled) return;

        if (!snap.exists()) {
          // One-time atomic seed guarded by /workspaces/{uid} sentinel
          const batch = writeBatch(db);
          batch.set(workspaceRef, {
            ownerId: currentUid,
            seeded: true,
            department: DEFAULT_DEPARTMENT,
            section: DEFAULT_SECTION,
            advisorName: DEFAULT_ADVISOR,
            customFieldDefs: DEFAULT_CUSTOM_FIELD_DEFS,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          for (const seed of INITIAL_STUDENTS) {
            const studentDocId = `${seed.id}_${currentUid.slice(0, 8)}`;
            const studentRef = doc(db, 'students', studentDocId);
            const clean = sanitizeStudentPayload(seed, DEFAULT_CUSTOM_FIELD_DEFS);
            batch.set(studentRef, {
              ...clean,
              ownerId: currentUid,
              studentUid: '',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }

          await batch.commit();
        }
      } catch (error) {
        if (!cancelled) {
          handleFirestoreError(error, OperationType.WRITE, workspacePath);
        }
        return;
      }

      if (cancelled) return;

      unsubWorkspace = onSnapshot(
        workspaceRef,
        (docSnap) => {
          if (!docSnap.exists()) return;
          const data = docSnap.data();
          if (typeof data.department === 'string') setDepartment(data.department);
          if (typeof data.section === 'string') setSection(data.section);
          if (typeof data.advisorName === 'string') setAdvisorName(data.advisorName);
          if (Array.isArray(data.customFieldDefs)) {
            setCustomFieldDefs(
              data.customFieldDefs.filter(
                (item): item is CustomFieldDef =>
                  Boolean(item && typeof item.key === 'string' && typeof item.label === 'string')
              )
            );
          }
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, workspacePath);
        }
      );

      const studentsPath = 'students';
      const studentsQuery = query(
        collection(db, studentsPath),
        where('ownerId', '==', currentUid),
        limit(100)
      );

      unsubStudents = onSnapshot(
        studentsQuery,
        (snapshot) => {
          const list = snapshot.docs.map((d) =>
            docToStudent(d.id, d.data() as Record<string, unknown>)
          );
          list.sort((a, b) => a.regNo.localeCompare(b.regNo));
          setStudents(list);
          setSyncing(false);
        },
        (error) => {
          setSyncing(false);
          handleFirestoreError(error, OperationType.LIST, studentsPath);
        }
      );
    }

    void initWorkspaceAndSubscribe(uid);

    return () => {
      cancelled = true;
      if (unsubStudents) unsubStudents();
      if (unsubWorkspace) unsubWorkspace();
    };
  }, [authReady, uid]);

  const signIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign in with Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    await signOutUser();
  }, []);

  const saveStudent = useCallback(
    async (data: StudentFormData, editingId?: string | null): Promise<Student> => {
      const clean = sanitizeStudentPayload(data, customFieldDefs);

      if (!uid) {
        const record: Student = {
          ...clean,
          id: editingId || `s${Date.now()}`,
          ownerId: 'local-preview',
          studentUid: '',
        };
        setStudents((prev) => {
          if (editingId) {
            return prev.map((item) => (item.id === editingId ? record : item));
          }
          return [record, ...prev];
        });
        return record;
      }

      if (editingId) {
        const path = `students/${editingId}`;
        try {
          await updateDoc(doc(db, 'students', editingId), {
            ...clean,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
        return {
          ...clean,
          id: editingId,
          ownerId: uid,
          studentUid: '',
        };
      }

      const newId = `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const path = `students/${newId}`;
      try {
        await setDoc(doc(db, 'students', newId), {
          ...clean,
          ownerId: uid,
          studentUid: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }

      return {
        ...clean,
        id: newId,
        ownerId: uid,
        studentUid: '',
      };
    },
    [uid, customFieldDefs]
  );

  const deleteStudent = useCallback(
    async (studentId: string): Promise<void> => {
      if (!uid) {
        setStudents((prev) => prev.filter((s) => s.id !== studentId));
        return;
      }
      const path = `students/${studentId}`;
      try {
        await deleteDoc(doc(db, 'students', studentId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [uid]
  );

  const addCustomField = useCallback(
    async (rawLabel: string): Promise<CustomFieldDef | null> => {
      const label = rawLabel.trim().slice(0, FIELD_LIMITS.customLabelMax);
      if (!label) return null;
      if (customFieldDefs.length >= FIELD_LIMITS.customFieldsMax) return null;

      const slug = label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 32);
      const key = `cf_${slug || 'field'}_${Date.now()}`;
      const nextDef: CustomFieldDef = { key, label };
      const nextDefs = [...customFieldDefs, nextDef];

      if (!uid) {
        setCustomFieldDefs(nextDefs);
        return nextDef;
      }

      const workspacePath = `workspaces/${uid}`;
      try {
        await updateDoc(doc(db, 'workspaces', uid), {
          customFieldDefs: nextDefs,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, workspacePath);
      }
      return nextDef;
    },
    [uid, customFieldDefs]
  );

  return {
    user,
    authReady,
    syncing,
    authError,
    students,
    customFieldDefs,
    department,
    section,
    advisorName,
    signIn,
    signOut,
    saveStudent,
    deleteStudent,
    addCustomField,
  };
}
