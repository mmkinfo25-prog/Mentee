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
import { StayBadge } from './StayBadge';
import { StudentAvatar } from './StudentAvatar';

interface StudentSelfServiceViewProps {
  students: Student[];
  activeStudentId: string;
  onSelectStudentId: (id: string) => void;
  customFieldDefs: CustomFieldDef[];
  advisorName: string;
  onSave: (data: StudentFormData, editingId: string) => Promise<void>;
}

function parseBoardAndYear(combined: string, fallbackBoard: string, fallbackYear: string) {
  const parts = combined.split('·').map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return { board: parts[0], year: parts[1] };
  }
  return { board: combined.trim() || fallbackBoard, year: fallbackYear };
}

export function StudentSelfServiceView({
  students,
  activeStudentId,
  onSelectStudentId,
  customFieldDefs,
  advisorName,
  onSave,
}: StudentSelfServiceViewProps) {
  const student =
    students.find((s) => s.id === activeStudentId) ||
    students.find((s) => s.regNo === '711523104028') ||
    students[0] ||
    null;

  const [name, setName] = useState('');
  const [regNo, setRegNo] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [mobile, setMobile] = useState('');
  const [parentMobile, setParentMobile] = useState('');
  const [address, setAddress] = useState('');
  const [stayType, setStayType] = useState<StayType>('Day scholar');
  const [busOrHostel, setBusOrHostel] = useState('');
  const [sem, setSem] = useState('Sem V');
  const [cgpa, setCgpa] = useState('');
  const [arrears, setArrears] = useState(0);
  const [school12, setSchool12] = useState('');
  const [boardYear12, setBoardYear12] = useState('');
  const [score12, setScore12] = useState('');
  const [school10, setSchool10] = useState('');
  const [boardYear10, setBoardYear10] = useState('');
  const [score10, setScore10] = useState('');
  const [photo, setPhoto] = useState(DEFAULT_STUDENT_PHOTO);
  const [customValues, setCustomValues] = useState<Record<string, string>>({});
  const [photoError, setPhotoError] = useState<string | null>(null);

  useEffect(() => {
    if (!student) return;
    setName(student.name);
    setRegNo(student.regNo);
    setRollNo(student.rollNo);
    setMobile(student.mobile);
    setParentMobile(student.parentMobile);
    setAddress(student.address);
    setStayType(student.stayType);
    setBusOrHostel(student.busOrHostel);
    setSem(student.sem);
    setCgpa(student.cgpa);
    setArrears(student.arrears);
    setSchool12(student.school12);
    setBoardYear12(`${student.board12} · ${student.year12}`);
    setScore12(student.score12);
    setSchool10(student.school10);
    setBoardYear10(`${student.board10} · ${student.year10}`);
    setScore10(student.score10);
    setPhoto(student.photo || DEFAULT_STUDENT_PHOTO);
    setCustomValues({ ...student.customValues });
    setPhotoError(null);
  }, [student]);

  if (!student) {
    return (
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-page-margin py-gutter-xl">
        <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center">
          <p className="text-body-md text-light-on-surface-variant">
            No student profile is available yet. Add a student from the Directory first.
          </p>
        </div>
      </main>
    );
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    try {
      const dataUrl = await compressPortraitFile(file);
      setPhoto(dataUrl);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Unable to process image.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed12 = parseBoardAndYear(boardYear12, student.board12, student.year12);
    const parsed10 = parseBoardAndYear(boardYear10, student.board10, student.year10);
    const usesBus = inferUsesBus(stayType, busOrHostel);

    await onSave(
      {
        name,
        regNo,
        rollNo,
        mobile,
        parentMobile,
        address,
        stayType,
        usesBus,
        busOrHostel,
        sem,
        cgpa,
        arrears,
        school12,
        board12: parsed12.board,
        year12: parsed12.year,
        score12,
        school10,
        board10: parsed10.board,
        year10: parsed10.year,
        score10,
        photo,
        customValues,
      },
      student.id
    );
  };

  const liveUsesBus = inferUsesBus(stayType, busOrHostel);

  const inputClass =
    'w-full px-gutter-lg py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 outline-none';
  const monoInputClass =
    'w-full px-gutter-lg py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 outline-none';
  const subtleMonoInputClass =
    'w-full px-gutter-lg py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 outline-none';

  return (
    <main className="flex-1 max-w-[1440px] w-full mx-auto px-page-margin py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
      {/* Left: Live Student ID Card & Photo Upload */}
      <aside
        className="lg:col-span-4 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden"
        aria-label="Student identity summary"
      >
        <div className="p-gutter-xl bg-light-surface-container-low border-b border-light-outline-variant flex flex-col items-center text-center gap-gutter-md">
          <StudentAvatar
            src={photo}
            name={name || student.name}
            sizeClass="w-24 h-24"
            borderClass="border-2 border-light-surface-container-lowest"
          />
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {name || student.name}
            </h2>
            <p className="font-mono text-mono-md text-light-on-surface-variant tabular-nums mt-0.5">
              {regNo} · {rollNo}
            </p>
          </div>

          <StayBadge
            stayType={stayType}
            usesBus={liveUsesBus}
            paddingClass="px-gutter-md py-gutter-xs"
          />

          <label className="inline-flex items-center gap-1.5 px-gutter-lg py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface hover:bg-light-surface-container-high cursor-pointer transition-colors duration-state-change ease-state-change">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              photo_camera
            </span>
            <span>Update photo</span>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="sr-only"
            />
          </label>
          {photoError && <p className="text-body-sm text-light-error">{photoError}</p>}
        </div>

        <div className="p-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Current semester
            </span>
            <span className="font-mono text-mono-md text-light-on-surface tabular-nums">{sem}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant">
              College CGPA
            </span>
            <span className="font-mono text-mono-md text-light-primary tabular-nums">{cgpa}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Faculty advisor
            </span>
            <span className="text-body-sm text-light-on-surface">{advisorName}</span>
          </div>

          {students.length > 1 && (
            <div className="pt-gutter-md border-t border-light-outline-variant/70">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Active student profile
                </span>
                <select
                  value={student.id}
                  onChange={(e) => onSelectStudentId(e.target.value)}
                  className="w-full px-gutter-md py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 outline-none"
                >
                  {students.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.rollNo})
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>
      </aside>

      {/* Right: Editable Student Details Form */}
      <section
        className="lg:col-span-8 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl"
        aria-label="Edit my student details"
      >
        <form
          id="student-self-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-gutter-xl"
        >
          {/* 1. Personal & Contact Info */}
          <fieldset className="flex flex-col gap-gutter-md">
            <legend className="font-headline text-title-md text-light-on-surface mb-1">
              Personal &amp; contact details
            </legend>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Full name</span>
                <input
                  required
                  maxLength={FIELD_LIMITS.nameMax}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Reg no</span>
                <input
                  required
                  maxLength={FIELD_LIMITS.regNoMax}
                  type="text"
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                  className={subtleMonoInputClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Roll no</span>
                <input
                  required
                  maxLength={FIELD_LIMITS.rollNoMax}
                  type="text"
                  value={rollNo}
                  onChange={(e) => setRollNo(e.target.value)}
                  className={subtleMonoInputClass}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Mobile no</span>
                <input
                  required
                  maxLength={FIELD_LIMITS.mobileMax}
                  type="tel"
                  inputMode="numeric"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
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
                  value={parentMobile}
                  onChange={(e) => setParentMobile(e.target.value)}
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
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={inputClass}
              />
            </label>
          </fieldset>

          {/* 2. Stay & College Bus */}
          <fieldset className="flex flex-col gap-gutter-md pt-gutter-lg border-t border-light-outline-variant">
            <legend className="font-headline text-title-md text-light-on-surface mb-1">
              Hosteller / Day scholar &amp; College bus
            </legend>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Stay status</span>
                <select
                  value={stayType}
                  onChange={(e) => setStayType(e.target.value as StayType)}
                  className={inputClass}
                >
                  <option value="Day scholar">Day scholar</option>
                  <option value="Hosteller">Hosteller</option>
                </select>
              </label>
              <label className="md:col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  College bus route / Hostel block
                </span>
                <input
                  required
                  maxLength={FIELD_LIMITS.busOrHostelMax}
                  type="text"
                  value={busOrHostel}
                  onChange={(e) => setBusOrHostel(e.target.value)}
                  className={inputClass}
                />
              </label>
            </div>
          </fieldset>

          {/* 3. Schooling & College Academic Info */}
          <fieldset className="flex flex-col gap-gutter-md pt-gutter-lg border-t border-light-outline-variant">
            <legend className="font-headline text-title-md text-light-on-surface mb-1">
              Schooling &amp; college academic info
            </legend>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Current semester
                </span>
                <input
                  required
                  maxLength={FIELD_LIMITS.semMax}
                  type="text"
                  value={sem}
                  onChange={(e) => setSem(e.target.value)}
                  className={monoInputClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">College CGPA</span>
                <input
                  required
                  maxLength={FIELD_LIMITS.cgpaMax}
                  type="text"
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value)}
                  className={monoInputClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Standing arrears
                </span>
                <input
                  required
                  type="number"
                  min={0}
                  max={FIELD_LIMITS.arrearsMax}
                  value={arrears}
                  onChange={(e) => setArrears(Number(e.target.value) || 0)}
                  className={monoInputClass}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter-md">
              <label className="md:col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Class XII (HSC) school
                </span>
                <input
                  required
                  maxLength={FIELD_LIMITS.schoolMax}
                  type="text"
                  value={school12}
                  onChange={(e) => setSchool12(e.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Board &amp; year
                </span>
                <input
                  required
                  maxLength={FIELD_LIMITS.boardMax}
                  type="text"
                  value={boardYear12}
                  onChange={(e) => setBoardYear12(e.target.value)}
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
                  value={score12}
                  onChange={(e) => setScore12(e.target.value)}
                  className={monoInputClass}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter-md">
              <label className="md:col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Class X (SSLC) school
                </span>
                <input
                  required
                  maxLength={FIELD_LIMITS.schoolMax}
                  type="text"
                  value={school10}
                  onChange={(e) => setSchool10(e.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Board &amp; year
                </span>
                <input
                  required
                  maxLength={FIELD_LIMITS.boardMax}
                  type="text"
                  value={boardYear10}
                  onChange={(e) => setBoardYear10(e.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">X Score (%)</span>
                <input
                  required
                  maxLength={FIELD_LIMITS.scoreMax}
                  type="text"
                  value={score10}
                  onChange={(e) => setScore10(e.target.value)}
                  className={monoInputClass}
                />
              </label>
            </div>
          </fieldset>

          {/* 4. Additional Faculty-Requested Fields */}
          <fieldset className="flex flex-col gap-gutter-md pt-gutter-lg border-t border-light-outline-variant">
            <legend className="font-headline text-title-md text-light-on-surface mb-1">
              Additional details
            </legend>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              {customFieldDefs.map((def) => {
                const isEmail = def.key.toLowerCase().includes('email');
                return (
                  <label key={def.key} className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-light-on-surface">
                      {def.label}
                    </span>
                    <input
                      type={isEmail ? 'email' : 'text'}
                      maxLength={FIELD_LIMITS.customValueMax}
                      value={customValues[def.key] || ''}
                      onChange={(e) =>
                        setCustomValues((prev) => ({
                          ...prev,
                          [def.key]: e.target.value,
                        }))
                      }
                      placeholder={`Enter ${def.label.toLowerCase()}`}
                      className={inputClass}
                    />
                  </label>
                );
              })}
            </div>
          </fieldset>
        </form>
      </section>
    </main>
  );
}
