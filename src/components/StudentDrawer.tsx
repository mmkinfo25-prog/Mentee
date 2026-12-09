import React, { useEffect, useState } from 'react';
import { compressPortraitFile, DEFAULT_STUDENT_PHOTO } from '../data/seedStudents';
import {
  FIELD_LIMITS,
  inferUsesBus,
  type CustomFieldDef,
  type StayType,
  type Student,
  type StudentFormData,
} from '../types';
import { StudentAvatar } from './StudentAvatar';

interface StudentDrawerProps {
  open: boolean;
  student: Student | null;
  customFieldDefs: CustomFieldDef[];
  onClose: () => void;
  onSave: (data: StudentFormData, editingId?: string | null) => Promise<void>;
  onDelete?: (studentId: string) => Promise<void>;
}

const EMPTY_FORM: StudentFormData = {
  name: '',
  regNo: '',
  rollNo: '',
  mobile: '',
  parentMobile: '',
  address: '',
  stayType: 'Hosteller',
  usesBus: false,
  busOrHostel: '',
  sem: 'Sem V',
  cgpa: '',
  arrears: 0,
  school12: '',
  board12: '',
  year12: '',
  score12: '',
  school10: '',
  board10: '',
  year10: '',
  score10: '',
  photo: DEFAULT_STUDENT_PHOTO,
  customValues: {},
};

export function StudentDrawer({
  open,
  student,
  customFieldDefs,
  onClose,
  onSave,
  onDelete,
}: StudentDrawerProps) {
  const [form, setForm] = useState<StudentFormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setConfirmDelete(false);
    setPhotoError(null);
    if (student) {
      setForm({
        name: student.name,
        regNo: student.regNo,
        rollNo: student.rollNo,
        mobile: student.mobile,
        parentMobile: student.parentMobile,
        address: student.address,
        stayType: student.stayType,
        usesBus: student.usesBus,
        busOrHostel: student.busOrHostel,
        sem: student.sem,
        cgpa: student.cgpa,
        arrears: student.arrears,
        school12: student.school12,
        board12: student.board12,
        year12: student.year12,
        score12: student.score12,
        school10: student.school10,
        board10: student.board10,
        year10: student.year10,
        score10: student.score10,
        photo: student.photo || DEFAULT_STUDENT_PHOTO,
        customValues: { ...student.customValues },
      });
    } else {
      setForm({ ...EMPTY_FORM, customValues: {} });
    }
  }, [open, student]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    try {
      const dataUrl = await compressPortraitFile(file);
      setForm((prev) => ({ ...prev, photo: dataUrl }));
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Unable to process image.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const next: StudentFormData = {
        ...form,
        usesBus: inferUsesBus(form.stayType, form.busOrHostel),
      };
      await onSave(next, student?.id ?? null);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!student || !onDelete) return;
    setSaving(true);
    try {
      await onDelete(student.id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-gutter-lg py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 outline-none';
  const monoInputClass =
    'w-full px-gutter-lg py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 outline-none';

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-light-scrim/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="h-full w-[560px] max-w-full bg-light-surface-container-lowest text-light-on-surface border-l border-light-outline-variant shadow-2xl overflow-y-auto flex flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between px-gutter-xl py-gutter-lg border-b border-light-outline-variant bg-light-surface-container-low">
          <div>
            <h2 id="drawer-title" className="font-headline text-headline-md text-light-on-surface">
              {student ? 'Edit student record' : 'Add student record'}
            </h2>
            <p className="text-body-sm text-light-on-surface-variant">
              Enter personal, transport, and school/college academic details
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-on-surface transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex-1 p-gutter-xl flex flex-col gap-gutter-xl">
          {/* Photo Upload Row */}
          <div className="flex items-center gap-gutter-lg p-gutter-lg rounded-md bg-light-surface-container-low border border-light-outline-variant/70">
            <StudentAvatar
              src={form.photo}
              name={form.name || 'Student'}
              sizeClass="w-16 h-16"
            />
            <div className="flex-1">
              <p className="font-label text-label-md text-light-on-surface">Student photograph</p>
              <p className="text-body-sm text-light-on-surface-variant mb-2">
                Passport-size portrait for faculty roster
              </p>
              <label className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface hover:bg-light-surface-container-high cursor-pointer transition-colors duration-state-change ease-state-change">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  upload
                </span>
                <span>Upload photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>
              {photoError && (
                <p className="text-body-sm text-light-error mt-1">{photoError}</p>
              )}
            </div>
          </div>

          {/* Section 1: Identity & Contact */}
          <fieldset className="flex flex-col gap-gutter-md">
            <legend className="font-headline text-title-md text-light-on-surface mb-1">
              Personal &amp; contact details
            </legend>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">Full name</span>
              <input
                required
                maxLength={FIELD_LIMITS.nameMax}
                type="text"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g. Divya Bharathi S"
                className={inputClass}
              />
            </label>

            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Reg no</span>
                <input
                  required
                  maxLength={FIELD_LIMITS.regNoMax}
                  type="text"
                  value={form.regNo}
                  onChange={(e) => setForm((prev) => ({ ...prev, regNo: e.target.value }))}
                  placeholder="711523104055"
                  className={monoInputClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Roll no</span>
                <input
                  required
                  maxLength={FIELD_LIMITS.rollNoMax}
                  type="text"
                  value={form.rollNo}
                  onChange={(e) => setForm((prev) => ({ ...prev, rollNo: e.target.value }))}
                  placeholder="23CS055"
                  className={monoInputClass}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Mobile no</span>
                <input
                  required
                  maxLength={FIELD_LIMITS.mobileMax}
                  type="tel"
                  inputMode="numeric"
                  value={form.mobile}
                  onChange={(e) => setForm((prev) => ({ ...prev, mobile: e.target.value }))}
                  placeholder="+91 98400 11223"
                  className={monoInputClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Parent contact no
                </span>
                <input
                  required
                  maxLength={FIELD_LIMITS.parentMobileMax}
                  type="tel"
                  inputMode="numeric"
                  value={form.parentMobile}
                  onChange={(e) => setForm((prev) => ({ ...prev, parentMobile: e.target.value }))}
                  placeholder="+91 94430 44556"
                  className={monoInputClass}
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Residential address
              </span>
              <textarea
                required
                maxLength={FIELD_LIMITS.addressMax}
                rows={2}
                value={form.address}
                onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                placeholder="Door no, Street, City, PIN code"
                className={inputClass}
              />
            </label>
          </fieldset>

          {/* Section 2: Stay & College Bus */}
          <fieldset className="flex flex-col gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
            <legend className="font-headline text-title-md text-light-on-surface mb-1">
              Hosteller / Day scholar &amp; College bus
            </legend>

            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Stay status</span>
                <select
                  value={form.stayType}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, stayType: e.target.value as StayType }))
                  }
                  className={inputClass}
                >
                  <option value="Hosteller">Hosteller</option>
                  <option value="Day scholar">Day scholar</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  College bus / Hostel block
                </span>
                <input
                  required
                  maxLength={FIELD_LIMITS.busOrHostelMax}
                  type="text"
                  value={form.busOrHostel}
                  onChange={(e) => setForm((prev) => ({ ...prev, busOrHostel: e.target.value }))}
                  placeholder="e.g. Route 14 — Gandhipuram"
                  className={inputClass}
                />
              </label>
            </div>
          </fieldset>

          {/* Section 3: Academic Info (School & College) */}
          <fieldset className="flex flex-col gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
            <legend className="font-headline text-title-md text-light-on-surface mb-1">
              Academic info (School &amp; College)
            </legend>

            <div className="grid grid-cols-3 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Semester</span>
                <input
                  required
                  maxLength={FIELD_LIMITS.semMax}
                  type="text"
                  value={form.sem}
                  onChange={(e) => setForm((prev) => ({ ...prev, sem: e.target.value }))}
                  className={monoInputClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">College CGPA</span>
                <input
                  required
                  maxLength={FIELD_LIMITS.cgpaMax}
                  type="text"
                  value={form.cgpa}
                  onChange={(e) => setForm((prev) => ({ ...prev, cgpa: e.target.value }))}
                  placeholder="8.75"
                  className={monoInputClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Arrears</span>
                <input
                  required
                  type="number"
                  min={0}
                  max={FIELD_LIMITS.arrearsMax}
                  value={form.arrears}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, arrears: Number(e.target.value) || 0 }))
                  }
                  className={monoInputClass}
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-gutter-md">
              <label className="col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Class XII (HSC) school
                </span>
                <input
                  required
                  maxLength={FIELD_LIMITS.schoolMax}
                  type="text"
                  value={form.school12}
                  onChange={(e) => setForm((prev) => ({ ...prev, school12: e.target.value }))}
                  placeholder="School name"
                  className={inputClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  XII Score (%)
                </span>
                <input
                  required
                  maxLength={FIELD_LIMITS.scoreMax}
                  type="text"
                  value={form.score12}
                  onChange={(e) => setForm((prev) => ({ ...prev, score12: e.target.value }))}
                  placeholder="92.4%"
                  className={monoInputClass}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">XII Board</span>
                <input
                  required
                  maxLength={FIELD_LIMITS.boardMax}
                  type="text"
                  value={form.board12}
                  onChange={(e) => setForm((prev) => ({ ...prev, board12: e.target.value }))}
                  placeholder="State Board / CBSE"
                  className={inputClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  XII Passing year
                </span>
                <input
                  required
                  maxLength={FIELD_LIMITS.yearMax}
                  type="text"
                  value={form.year12}
                  onChange={(e) => setForm((prev) => ({ ...prev, year12: e.target.value }))}
                  placeholder="2023"
                  className={monoInputClass}
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-gutter-md">
              <label className="col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Class X (SSLC) school
                </span>
                <input
                  required
                  maxLength={FIELD_LIMITS.schoolMax}
                  type="text"
                  value={form.school10}
                  onChange={(e) => setForm((prev) => ({ ...prev, school10: e.target.value }))}
                  placeholder="School name"
                  className={inputClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">X Score (%)</span>
                <input
                  required
                  maxLength={FIELD_LIMITS.scoreMax}
                  type="text"
                  value={form.score10}
                  onChange={(e) => setForm((prev) => ({ ...prev, score10: e.target.value }))}
                  placeholder="95.0%"
                  className={monoInputClass}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">X Board</span>
                <input
                  required
                  maxLength={FIELD_LIMITS.boardMax}
                  type="text"
                  value={form.board10}
                  onChange={(e) => setForm((prev) => ({ ...prev, board10: e.target.value }))}
                  placeholder="State Board / CBSE"
                  className={inputClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  X Passing year
                </span>
                <input
                  required
                  maxLength={FIELD_LIMITS.yearMax}
                  type="text"
                  value={form.year10}
                  onChange={(e) => setForm((prev) => ({ ...prev, year10: e.target.value }))}
                  placeholder="2021"
                  className={monoInputClass}
                />
              </label>
            </div>
          </fieldset>

          {/* Section 4: Professor Custom Fields */}
          <fieldset className="flex flex-col gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
            <legend className="font-headline text-title-md text-light-on-surface mb-1">
              Additional custom fields
            </legend>
            <div className="grid grid-cols-2 gap-gutter-md">
              {customFieldDefs.map((def) => (
                <label key={def.key} className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    {def.label}
                  </span>
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.customValueMax}
                    value={form.customValues[def.key] || ''}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        customValues: {
                          ...prev.customValues,
                          [def.key]: e.target.value,
                        },
                      }))
                    }
                    placeholder={`Enter ${def.label.toLowerCase()}`}
                    className={inputClass}
                  />
                </label>
              ))}
            </div>
          </fieldset>

          {/* Drawer Footer Actions */}
          <div className="sticky bottom-0 pt-gutter-lg pb-gutter-sm bg-light-surface-container-lowest border-t border-light-outline-variant flex items-center justify-between gap-gutter-md">
            <div>
              {student && onDelete && !confirmDelete && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1 px-gutter-md py-gutter-sm rounded-full text-light-error hover:bg-light-error-container/50 font-label text-label-md transition-colors duration-state-change ease-state-change whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    delete
                  </span>
                  <span>Remove</span>
                </button>
              )}
              {student && onDelete && confirmDelete && (
                <div className="flex items-center gap-gutter-sm">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleDelete}
                    className="px-gutter-md py-1.5 rounded-full bg-light-error text-light-on-error font-label text-label-md hover:opacity-90 transition-opacity whitespace-nowrap"
                  >
                    Confirm remove
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-gutter-sm py-1.5 font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap"
                  >
                    Keep
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-gutter-md">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center px-gutter-xl py-gutter-md rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change whitespace-nowrap"
              >
                <span className="font-label text-label-lg">Cancel</span>
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 transition-colors duration-state-change ease-state-change whitespace-nowrap"
              >
                <span className="font-label text-label-lg">
                  {saving ? 'Saving...' : 'Save record'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
