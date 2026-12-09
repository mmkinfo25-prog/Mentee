import { useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FacultyDirectoryView } from './components/FacultyDirectoryView';
import { StudentSelfServiceView } from './components/StudentSelfServiceView';
import { useRosterStore } from './hooks/useRosterStore';
import type { PortalView, Student, StudentFormData } from './types';

function CrimsonArchiveApp() {
  const store = useRosterStore();
  const [view, setView] = useState<PortalView>('directory');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDirectoryId, setSelectedDirectoryId] = useState('s1');
  const [selectedSelfServiceId, setSelectedSelfServiceId] = useState('s2');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const [selfServiceSaved, setSelfServiceSaved] = useState(false);
  const [selfServiceSaving, setSelfServiceSaving] = useState(false);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (store.students.length === 0) return;
    if (!store.students.some((s) => s.id === selectedDirectoryId)) {
      setSelectedDirectoryId(store.students[0].id);
    }
    if (!store.students.some((s) => s.id === selectedSelfServiceId)) {
      const kavya = store.students.find((s) => s.regNo === '711523104028');
      setSelectedSelfServiceId(kavya ? kavya.id : store.students[0].id);
    }
  }, [store.students, selectedDirectoryId, selectedSelfServiceId]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleOpenAddDrawer = () => {
    setEditingStudent(null);
    setDrawerOpen(true);
  };

  const handleOpenEditDrawer = (student: Student) => {
    setEditingStudent(student);
    setDrawerOpen(true);
  };

  const handleSelfServiceSave = async (data: StudentFormData, editingId: string) => {
    setSelfServiceSaving(true);
    try {
      await store.saveStudent(data, editingId);
      setSelfServiceSaved(true);
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        setSelfServiceSaved(false);
      }, 3000);
    } finally {
      setSelfServiceSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Unified Sticky Crimson Archive Header */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin py-gutter-lg flex flex-wrap items-center justify-between gap-gutter-lg">
          {/* Brand & Screen Identity */}
          <div className="flex items-center gap-gutter-md min-w-0">
            <div className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {view === 'directory' ? 'school' : 'badge'}
              </span>
            </div>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-lg text-light-on-surface leading-tight truncate">
                {view === 'directory' ? 'Student Directory' : 'My Student Profile'}
              </h1>
              <p className="text-body-sm text-light-on-surface-variant truncate">
                {view === 'directory'
                  ? `${store.department} · ${store.section} · Faculty Advisor: ${store.advisorName}`
                  : `${store.department} · ${store.section} · Student Self-Service`}
              </p>
            </div>
          </div>

          {/* Right Controls: Screen Nav + Contextual Search / Primary CTA + Cloud Sync Auth */}
          <div className="flex flex-wrap items-center gap-gutter-md">
            <nav
              aria-label="Workspace views"
              className="flex items-center gap-gutter-lg pr-gutter-sm border-r border-light-outline-variant"
            >
              <button
                type="button"
                onClick={() => setView('directory')}
                className={`font-label text-label-md transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 pb-0.5 ${
                  view === 'directory'
                    ? 'text-light-primary border-b-2 border-light-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface border-b-2 border-transparent'
                }`}
              >
                Directory
              </button>
              <button
                type="button"
                onClick={() => setView('self-service')}
                className={`font-label text-label-md transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 pb-0.5 ${
                  view === 'self-service'
                    ? 'text-light-primary border-b-2 border-light-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface border-b-2 border-transparent'
                }`}
              >
                Student Portal
              </button>
            </nav>

            {view === 'directory' ? (
              <>
                <label className="relative flex items-center w-64 sm:w-72 xl:w-80">
                  <span className="sr-only font-label text-label-md">Search students</span>
                  <span
                    className="material-symbols-outlined text-[20px] text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, Reg no, or Roll no..."
                    className="w-full pl-11 pr-gutter-lg py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 outline-none transition-colors duration-state-change ease-state-change"
                  />
                </label>

                <button
                  type="button"
                  onClick={handleOpenAddDrawer}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-2.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change shrink-0 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    person_add
                  </span>
                  <span className="font-label text-label-lg">Add student</span>
                </button>
              </>
            ) : (
              <>
                {selfServiceSaved && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1.5 px-gutter-lg py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container whitespace-nowrap shrink-0"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      check_circle
                    </span>
                    <span className="font-label text-label-md">Details updated</span>
                  </span>
                )}

                <button
                  form="student-self-form"
                  type="submit"
                  disabled={selfServiceSaving}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-2.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change shrink-0 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    save
                  </span>
                  <span className="font-label text-label-lg">
                    {selfServiceSaving ? 'Saving...' : 'Save my details'}
                  </span>
                </button>
              </>
            )}

            {/* Account / Cloud Persistence Button */}
            {store.authReady &&
              (store.user ? (
                <button
                  type="button"
                  onClick={store.signOut}
                  title={`Signed in as ${store.user.email || store.user.displayName} — click to sign out`}
                  className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change shrink-0 whitespace-nowrap"
                >
                  <span
                    className="material-symbols-outlined text-[16px] text-light-secondary"
                    aria-hidden="true"
                  >
                    cloud_done
                  </span>
                  <span className="font-label text-label-md max-w-[110px] truncate">
                    {store.user.displayName?.split(' ')[0] || 'Account'}
                  </span>
                  <span
                    className="material-symbols-outlined text-[15px] text-light-on-surface-variant"
                    aria-hidden="true"
                  >
                    logout
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={store.signIn}
                  className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change shrink-0 whitespace-nowrap"
                >
                  <span
                    className="material-symbols-outlined text-[16px] text-light-primary"
                    aria-hidden="true"
                  >
                    login
                  </span>
                  <span className="font-label text-label-md">Sign in to sync</span>
                </button>
              ))}
          </div>
        </div>

        {store.authError && (
          <div className="max-w-[1440px] mx-auto px-page-margin pb-gutter-md">
            <p className="text-body-sm text-light-error bg-light-error-container/50 px-gutter-md py-gutter-xs rounded-md">
              {store.authError}
            </p>
          </div>
        )}
      </header>

      {/* Active View */}
      {store.syncing ? (
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-page-margin py-gutter-xl">
          <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-md">
            <div className="h-5 w-48 rounded bg-light-surface-container-high animate-pulse" />
            <div className="h-12 w-full rounded bg-light-surface-container-low animate-pulse" />
            <div className="h-12 w-full rounded bg-light-surface-container-low animate-pulse" />
            <div className="h-12 w-full rounded bg-light-surface-container-low animate-pulse" />
          </div>
        </main>
      ) : view === 'directory' ? (
        <FacultyDirectoryView
          students={store.students}
          customFieldDefs={store.customFieldDefs}
          searchQuery={searchQuery}
          selectedId={selectedDirectoryId}
          onSelectStudent={setSelectedDirectoryId}
          onSaveStudent={store.saveStudent}
          onDeleteStudent={store.deleteStudent}
          onAddCustomField={store.addCustomField}
          drawerOpen={drawerOpen}
          editingStudent={editingStudent}
          onOpenEditDrawer={handleOpenEditDrawer}
          onCloseDrawer={() => setDrawerOpen(false)}
          onResetSearch={() => setSearchQuery('')}
        />
      ) : (
        <StudentSelfServiceView
          students={store.students}
          activeStudentId={selectedSelfServiceId}
          onSelectStudentId={setSelectedSelfServiceId}
          customFieldDefs={store.customFieldDefs}
          advisorName={store.advisorName}
          onSave={handleSelfServiceSave}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CrimsonArchiveApp />
    </ErrorBoundary>
  );
}
