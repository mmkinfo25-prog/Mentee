import React, { useMemo, useState } from 'react';
import {
  FIELD_LIMITS,
  type CustomFieldDef,
  type DossierTab,
  type FilterMode,
  type Student,
  type StudentFormData,
} from '../types';
import { StayBadge } from './StayBadge';
import { StudentAvatar } from './StudentAvatar';
import { StudentDrawer } from './StudentDrawer';

interface FacultyDirectoryViewProps {
  students: Student[];
  customFieldDefs: CustomFieldDef[];
  searchQuery: string;
  selectedId: string;
  onSelectStudent: (id: string) => void;
  onSaveStudent: (data: StudentFormData, editingId?: string | null) => Promise<Student>;
  onDeleteStudent: (studentId: string) => Promise<void>;
  onAddCustomField: (label: string) => Promise<CustomFieldDef | null>;
  drawerOpen: boolean;
  editingStudent: Student | null;
  onOpenEditDrawer: (student: Student) => void;
  onCloseDrawer: () => void;
  onResetSearch: () => void;
}

export function FacultyDirectoryView({
  students,
  customFieldDefs,
  searchQuery,
  selectedId,
  onSelectStudent,
  onSaveStudent,
  onDeleteStudent,
  onAddCustomField,
  drawerOpen,
  editingStudent,
  onOpenEditDrawer,
  onCloseDrawer,
  onResetSearch,
}: FacultyDirectoryViewProps) {
  const [activeFilter, setActiveFilter] = useState<FilterMode>('all');
  const [activeTab, setActiveTab] = useState<DossierTab>('personal');
  const [sortBy, setSortBy] = useState<'regNo' | 'cgpa'>('regNo');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const [addingField, setAddingField] = useState(false);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [savingField, setSavingField] = useState(false);

  const counts = useMemo(() => {
    return {
      all: students.length,
      hosteller: students.filter((s) => s.stayType === 'Hosteller').length,
      dayScholar: students.filter((s) => s.stayType === 'Day scholar').length,
      bus: students.filter((s) => s.usesBus).length,
    };
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = students.filter((s) => {
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'bus' ? s.usesBus : s.stayType === activeFilter);
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.regNo.toLowerCase().includes(q) ||
        s.rollNo.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'cgpa') {
        const diff = (parseFloat(a.cgpa) || 0) - (parseFloat(b.cgpa) || 0);
        return sortDir === 'asc' ? diff : -diff;
      }
      const cmp = a.regNo.localeCompare(b.regNo);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [students, activeFilter, searchQuery, sortBy, sortDir]);

  const selectedStudent = useMemo(() => {
    return students.find((s) => s.id === selectedId) || filteredStudents[0] || students[0] || null;
  }, [students, filteredStudents, selectedId]);

  const handleSortToggle = (column: 'regNo' | 'cgpa') => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortDir(column === 'cgpa' ? 'desc' : 'asc');
    }
  };

  const handleCreateCustomField = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFieldLabel.trim();
    if (!trimmed) return;
    setSavingField(true);
    try {
      await onAddCustomField(trimmed);
      setNewFieldLabel('');
      setAddingField(false);
    } finally {
      setSavingField(false);
    }
  };

  const handleSaveFromDrawer = async (data: StudentFormData, editingId?: string | null) => {
    const saved = await onSaveStudent(data, editingId);
    onSelectStudent(saved.id);
  };

  const filterButtons: {
    id: FilterMode;
    label: string;
    count: number;
    icon?: string;
    iconColor?: string;
  }[] = [
    { id: 'all', label: 'All students', count: counts.all },
    {
      id: 'Hosteller',
      label: 'Hosteller',
      count: counts.hosteller,
      icon: 'apartment',
      iconColor: 'text-light-primary',
    },
    {
      id: 'Day scholar',
      label: 'Day scholar',
      count: counts.dayScholar,
      icon: 'home',
      iconColor: 'text-light-secondary',
    },
    {
      id: 'bus',
      label: 'College bus',
      count: counts.bus,
      icon: 'directions_bus',
      iconColor: 'text-light-secondary',
    },
  ];

  const transportIcon =
    selectedStudent?.stayType === 'Hosteller'
      ? 'apartment'
      : selectedStudent?.usesBus
        ? 'directions_bus'
        : 'home';

  return (
    <>
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
        {/* Filter Bar & Summary Counts */}
        <section
          aria-label="Roster filters"
          className="flex flex-wrap items-center justify-between gap-gutter-lg"
        >
          <div
            className="flex flex-wrap items-center gap-gutter-sm"
            role="group"
            aria-label="Filter by residence and transport"
          >
            {filterButtons.map((btn) => {
              const isActive = activeFilter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setActiveFilter(btn.id)}
                  aria-pressed={isActive}
                  className={
                    isActive
                      ? 'inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0'
                      : 'inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0'
                  }
                >
                  {btn.icon && (
                    <span
                      className={`material-symbols-outlined text-[16px] ${
                        isActive ? 'text-light-on-primary' : btn.iconColor
                      }`}
                      aria-hidden="true"
                    >
                      {btn.icon}
                    </span>
                  )}
                  <span className="font-label text-label-md">{btn.label}</span>
                  <span
                    className={`inline-flex items-center justify-center min-w-6 px-1.5 py-0.5 rounded-full font-mono tabular-nums ${
                      isActive
                        ? 'bg-light-on-primary/20 text-light-on-primary'
                        : 'bg-light-surface-container-high text-light-on-surface'
                    }`}
                  >
                    <span className="text-label-md">{btn.count}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-body-sm text-light-on-surface-variant tabular-nums">
            Showing {filteredStudents.length} of {students.length} students
          </p>
        </section>

        {/* Workspace Grid: Roster Ledger + Dossier Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left: Student Roster Table */}
          <section className="lg:col-span-7 xl:col-span-8" aria-label="Student roster">
            <div className="w-full overflow-x-auto rounded-lg border border-light-outline-variant bg-light-surface-container-lowest">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-gutter-lg py-gutter-md">
                      <span className="font-label text-label-md text-light-on-surface-variant">
                        Student
                      </span>
                    </th>
                    <th
                      scope="col"
                      aria-sort={
                        sortBy === 'regNo'
                          ? sortDir === 'asc'
                            ? 'ascending'
                            : 'descending'
                          : 'none'
                      }
                      className="px-gutter-lg py-gutter-md"
                    >
                      <button
                        type="button"
                        onClick={() => handleSortToggle('regNo')}
                        className="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface hover:text-light-primary transition-colors whitespace-nowrap"
                      >
                        <span>Reg no / Roll no</span>
                        <span
                          className="material-symbols-outlined text-[15px] text-light-on-surface-variant"
                          aria-hidden="true"
                        >
                          {sortBy === 'regNo'
                            ? sortDir === 'asc'
                              ? 'arrow_upward'
                              : 'arrow_downward'
                            : 'unfold_more'}
                        </span>
                      </button>
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md">
                      <span className="font-label text-label-md text-light-on-surface-variant">
                        Contacts
                      </span>
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md">
                      <span className="font-label text-label-md text-light-on-surface-variant">
                        Stay &amp; Bus
                      </span>
                    </th>
                    <th
                      scope="col"
                      aria-sort={
                        sortBy === 'cgpa'
                          ? sortDir === 'asc'
                            ? 'ascending'
                            : 'descending'
                          : 'none'
                      }
                      className="px-gutter-lg py-gutter-md text-right"
                    >
                      <button
                        type="button"
                        onClick={() => handleSortToggle('cgpa')}
                        className="inline-flex items-center justify-end gap-1 font-label text-label-md text-light-on-surface-variant hover:text-light-primary transition-colors whitespace-nowrap ml-auto"
                      >
                        <span>CGPA</span>
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          {sortBy === 'cgpa'
                            ? sortDir === 'asc'
                              ? 'arrow_upward'
                              : 'arrow_downward'
                            : 'unfold_more'}
                        </span>
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/60">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-gutter-lg py-section text-center">
                        <p className="text-body-md text-light-on-surface-variant mb-3">
                          No student records match your current search or filter.
                        </p>
                        {(activeFilter !== 'all' || searchQuery.trim() !== '') && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveFilter('all');
                              onResetSearch();
                            }}
                            className="inline-flex items-center gap-1.5 px-gutter-lg py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-primary hover:bg-light-surface-container-low transition-colors"
                          >
                            <span>Reset filters</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((s) => {
                      const isSelected = selectedStudent?.id === s.id;
                      return (
                        <tr
                          key={s.id}
                          aria-selected={isSelected}
                          onClick={() => onSelectStudent(s.id)}
                          className={`${
                            isSelected
                              ? 'bg-light-surface-container-low'
                              : 'hover:bg-light-surface-container-low/60'
                          } cursor-pointer transition-colors duration-state-change ease-state-change`}
                        >
                          <td className="px-gutter-lg py-gutter-md">
                            <div className="flex items-center gap-gutter-md">
                              <StudentAvatar src={s.photo} name={s.name} sizeClass="w-10 h-10" />
                              <div className="min-w-0">
                                <p className="text-body-md font-medium text-light-on-surface truncate">
                                  {s.name}
                                </p>
                                <p className="text-body-sm text-light-on-surface-variant">{s.sem}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-gutter-lg py-gutter-md">
                            <p className="font-mono text-mono-md text-light-on-surface tabular-nums">
                              {s.regNo}
                            </p>
                            <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                              {s.rollNo}
                            </p>
                          </td>
                          <td className="px-gutter-lg py-gutter-md">
                            <p className="font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                              {s.mobile}
                            </p>
                            <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                              P: {s.parentMobile}
                            </p>
                          </td>
                          <td className="px-gutter-lg py-gutter-md">
                            <StayBadge stayType={s.stayType} usesBus={s.usesBus} />
                          </td>
                          <td className="px-gutter-lg py-gutter-md text-right">
                            <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                              {s.cgpa}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Right: Student Dossier Inspector */}
          <aside
            className="lg:col-span-5 xl:col-span-4 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden"
            aria-label="Selected student dossier"
          >
            {!selectedStudent ? (
              <div className="p-gutter-xl text-center">
                <p className="text-body-md text-light-on-surface-variant">
                  Select a student from the roster to inspect their dossier.
                </p>
              </div>
            ) : (
              <>
                {/* Dossier Header */}
                <div className="p-gutter-xl bg-light-surface-container-low border-b border-light-outline-variant flex items-start justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-lg min-w-0">
                    <StudentAvatar
                      src={selectedStudent.photo}
                      name={selectedStudent.name}
                      sizeClass="w-16 h-16"
                      borderClass="border-2 border-light-surface-container-lowest"
                    />
                    <div className="min-w-0">
                      <h2 className="font-headline text-title-md text-light-on-surface truncate">
                        {selectedStudent.name}
                      </h2>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums mt-0.5">
                        Reg: {selectedStudent.regNo} · Roll: {selectedStudent.rollNo}
                      </p>
                      <div className="mt-2">
                        <StayBadge
                          stayType={selectedStudent.stayType}
                          usesBus={selectedStudent.usesBus}
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenEditDrawer(selectedStudent)}
                    className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-state-change ease-state-change shrink-0 whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      edit
                    </span>
                    <span className="font-label text-label-md">Edit</span>
                  </button>
                </div>

                {/* Dossier Tabs */}
                <div
                  className="px-gutter-xl pt-gutter-md border-b border-light-outline-variant flex items-center gap-gutter-lg"
                  role="tablist"
                  aria-label="Student information sections"
                >
                  {(
                    [
                      { id: 'personal', label: 'Personal' },
                      { id: 'transport', label: 'Stay & Bus' },
                      { id: 'academics', label: 'Academic info' },
                    ] as const
                  ).map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveTab(tab.id)}
                        className={
                          isActive
                            ? 'pb-gutter-md border-b-2 border-light-primary text-light-primary font-label text-label-md transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0'
                            : 'pb-gutter-md border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface font-label text-label-md transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0'
                        }
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Tab Panels */}
                <div className="p-gutter-xl">
                  {activeTab === 'personal' && (
                    <div className="flex flex-col gap-gutter-lg">
                      <div className="grid grid-cols-2 gap-gutter-lg">
                        <div className="p-gutter-md rounded-md bg-light-surface-container-low">
                          <p className="font-label text-label-md text-light-on-surface-variant">
                            Student mobile no
                          </p>
                          <p className="font-mono text-mono-md text-light-on-surface tabular-nums mt-1">
                            {selectedStudent.mobile}
                          </p>
                        </div>
                        <div className="p-gutter-md rounded-md bg-light-surface-container-low">
                          <p className="font-label text-label-md text-light-on-surface-variant">
                            Parent contact no
                          </p>
                          <p className="font-mono text-mono-md text-light-on-surface tabular-nums mt-1">
                            {selectedStudent.parentMobile}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="font-label text-label-md text-light-on-surface-variant mb-1">
                          Residential address
                        </p>
                        <p className="text-body-md text-light-on-surface text-pretty">
                          {selectedStudent.address}
                        </p>
                      </div>

                      <div className="pt-gutter-md border-t border-light-outline-variant/70 flex flex-col gap-gutter-sm">
                        <div className="flex items-center justify-between">
                          <p className="font-label text-label-md text-light-on-surface-variant">
                            Schooling summary
                          </p>
                          <button
                            type="button"
                            onClick={() => setActiveTab('academics')}
                            className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
                          >
                            Full academic info
                          </button>
                        </div>
                        <div className="grid grid-cols-1 gap-gutter-sm">
                          <div className="p-gutter-md rounded-md bg-light-surface-container-low flex items-center justify-between gap-gutter-md">
                            <div>
                              <p className="font-label text-label-md text-light-on-surface">
                                Class XII (HSC)
                              </p>
                              <p className="text-body-sm text-light-on-surface-variant text-balance">
                                {selectedStudent.school12} · {selectedStudent.board12} (
                                {selectedStudent.year12})
                              </p>
                            </div>
                            <span className="font-mono text-mono-md text-light-primary tabular-nums shrink-0">
                              {selectedStudent.score12}
                            </span>
                          </div>
                          <div className="p-gutter-md rounded-md bg-light-surface-container-low flex items-center justify-between gap-gutter-md">
                            <div>
                              <p className="font-label text-label-md text-light-on-surface">
                                Class X (SSLC)
                              </p>
                              <p className="text-body-sm text-light-on-surface-variant text-balance">
                                {selectedStudent.school10} · {selectedStudent.board10} (
                                {selectedStudent.year10})
                              </p>
                            </div>
                            <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                              {selectedStudent.score10}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Professor-Defined Custom Fields */}
                      <div className="pt-gutter-md border-t border-light-outline-variant/70 flex flex-col gap-gutter-sm">
                        <div className="flex items-center justify-between">
                          <p className="font-label text-label-md text-light-on-surface-variant">
                            Additional fields
                          </p>
                          {customFieldDefs.length < FIELD_LIMITS.customFieldsMax && (
                            <button
                              type="button"
                              onClick={() => {
                                setAddingField(true);
                                setNewFieldLabel('');
                              }}
                              className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
                            >
                              <span
                                className="material-symbols-outlined text-[16px]"
                                aria-hidden="true"
                              >
                                add
                              </span>
                              <span>Add field</span>
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-gutter-sm">
                          {customFieldDefs.map((def) => (
                            <div
                              key={def.key}
                              className="p-gutter-md rounded-md bg-light-surface-container-low"
                            >
                              <p className="font-label text-label-md text-light-on-surface-variant">
                                {def.label}
                              </p>
                              <p className="text-body-sm text-light-on-surface mt-0.5 break-all">
                                {selectedStudent.customValues?.[def.key] || '—'}
                              </p>
                            </div>
                          ))}
                        </div>
                        {addingField && (
                          <form
                            onSubmit={handleCreateCustomField}
                            className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-sm"
                          >
                            <p className="font-label text-label-md text-light-on-surface">
                              New custom field (applies to all students)
                            </p>
                            <div className="flex items-center gap-gutter-sm">
                              <input
                                autoFocus
                                type="text"
                                maxLength={FIELD_LIMITS.customLabelMax}
                                value={newFieldLabel}
                                onChange={(e) => setNewFieldLabel(e.target.value)}
                                placeholder="e.g. Blood group, Aadhar no"
                                className="flex-1 min-w-0 px-gutter-md py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 outline-none"
                              />
                              <button
                                type="submit"
                                disabled={savingField || !newFieldLabel.trim()}
                                className="px-gutter-md py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-60 transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
                              >
                                Create
                              </button>
                              <button
                                type="button"
                                onClick={() => setAddingField(false)}
                                className="px-gutter-md py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high whitespace-nowrap shrink-0"
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'transport' && (
                    <div className="flex flex-col gap-gutter-lg">
                      <div className="p-gutter-lg rounded-md bg-light-surface-container-low flex items-center justify-between gap-gutter-md">
                        <div>
                          <p className="font-label text-label-md text-light-on-surface-variant">
                            Accommodation type
                          </p>
                          <p className="font-headline text-title-md text-light-on-surface mt-0.5">
                            {selectedStudent.stayType}
                          </p>
                        </div>
                        <span
                          className={`material-symbols-outlined text-[24px] ${
                            selectedStudent.stayType === 'Hosteller'
                              ? 'text-light-primary'
                              : 'text-light-secondary'
                          }`}
                          aria-hidden="true"
                        >
                          {transportIcon}
                        </span>
                      </div>

                      <div>
                        <p className="font-label text-label-md text-light-on-surface-variant mb-1">
                          College bus / Hostel details
                        </p>
                        <p className="text-body-md text-light-on-surface">
                          {selectedStudent.busOrHostel}
                        </p>
                      </div>
                    </div>
                  )}

                  {activeTab === 'academics' && (
                    <div className="flex flex-col gap-gutter-lg">
                      {/* College Summary */}
                      <div className="grid grid-cols-3 gap-gutter-md">
                        <div className="p-gutter-md rounded-md bg-light-surface-container-low">
                          <p className="font-label text-label-md text-light-on-surface-variant">
                            Semester
                          </p>
                          <p className="font-mono text-mono-md text-light-on-surface tabular-nums mt-1">
                            {selectedStudent.sem}
                          </p>
                        </div>
                        <div className="p-gutter-md rounded-md bg-light-surface-container-low">
                          <p className="font-label text-label-md text-light-on-surface-variant">
                            College CGPA
                          </p>
                          <p className="font-mono text-mono-md text-light-primary tabular-nums mt-1">
                            {selectedStudent.cgpa}
                          </p>
                        </div>
                        <div className="p-gutter-md rounded-md bg-light-surface-container-low">
                          <p className="font-label text-label-md text-light-on-surface-variant">
                            Arrears
                          </p>
                          <p className="font-mono text-mono-md text-light-on-surface tabular-nums mt-1">
                            {selectedStudent.arrears}
                          </p>
                        </div>
                      </div>

                      {/* School History Table */}
                      <div className="w-full overflow-x-auto rounded-md border border-light-outline-variant bg-light-surface-container-lowest">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                            <tr>
                              <th scope="col" className="px-gutter-md py-gutter-sm">
                                <span className="font-label text-label-md text-light-on-surface-variant">
                                  School level
                                </span>
                              </th>
                              <th scope="col" className="px-gutter-md py-gutter-sm">
                                <span className="font-label text-label-md text-light-on-surface-variant">
                                  School name
                                </span>
                              </th>
                              <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                                <span className="font-label text-label-md text-light-on-surface-variant">
                                  Score
                                </span>
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-light-outline-variant/60">
                            <tr>
                              <td className="px-gutter-md py-gutter-sm">
                                <span className="text-body-sm text-light-on-surface whitespace-nowrap">
                                  Class XII (HSC)
                                </span>
                              </td>
                              <td className="px-gutter-md py-gutter-sm">
                                <p className="text-body-sm text-light-on-surface">
                                  {selectedStudent.school12}
                                </p>
                                <p className="text-body-sm text-light-on-surface-variant">
                                  {selectedStudent.board12} · {selectedStudent.year12} · English
                                </p>
                              </td>
                              <td className="px-gutter-md py-gutter-sm text-right">
                                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                                  {selectedStudent.score12}
                                </span>
                              </td>
                            </tr>
                            <tr>
                              <td className="px-gutter-md py-gutter-sm">
                                <span className="text-body-sm text-light-on-surface whitespace-nowrap">
                                  Class X (SSLC)
                                </span>
                              </td>
                              <td className="px-gutter-md py-gutter-sm">
                                <p className="text-body-sm text-light-on-surface">
                                  {selectedStudent.school10}
                                </p>
                                <p className="text-body-sm text-light-on-surface-variant">
                                  {selectedStudent.board10} · {selectedStudent.year10} · English
                                </p>
                              </td>
                              <td className="px-gutter-md py-gutter-sm text-right">
                                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                                  {selectedStudent.score10}
                                </span>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </aside>
        </div>
      </main>

      <StudentDrawer
        open={drawerOpen}
        student={editingStudent}
        customFieldDefs={customFieldDefs}
        onClose={onCloseDrawer}
        onSave={handleSaveFromDrawer}
        onDelete={onDeleteStudent}
      />
    </>
  );
}
