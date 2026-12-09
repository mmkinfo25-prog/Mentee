import type { CustomFieldDef, Student } from '../types';

export const DEFAULT_DEPARTMENT = 'B.E. Computer Science & Engineering';
export const DEFAULT_SECTION = 'III Year, Section A';
export const DEFAULT_ADVISOR = 'Dr. R. Venkatesh';

export const DEFAULT_CUSTOM_FIELD_DEFS: CustomFieldDef[] = [
  { key: 'bloodGroup', label: 'Blood group' },
  { key: 'collegeEmail', label: 'College email' },
];

export const DEFAULT_STUDENT_PHOTO =
  'https://lh3.googleusercontent.com/aida/ALJJyrAjVh-aHYf1rEhf44VNGi3jnpwFE9eAieMM7h8Xx1Ot8fQK4F58k8AMDJ4bdQVHYr4yRCRdocZmJHrc0tXMUSAwSZSeBHIJlaI0A6lkkNjo5kcEPy_akRQ99kctNZFb14Chvbra1xifdeLAR0P38simY7bQFqjbGnEpuiJ2bo140wS5Jkk9hVq1pGOmigIUVAgvAvrrg3KTl9g6uvKKbuLze7Xv-ymhQHtUdbeWiel8cAMBtdlTVw';

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 's1',
    ownerId: 'local-preview',
    studentUid: '',
    name: 'Aarav Subramanian',
    regNo: '711523104004',
    rollNo: '23CS004',
    mobile: '+91 98401 23456',
    parentMobile: '+91 94431 88720',
    address: '42, Bharathi Park 2nd Cross, Saibaba Colony, Coimbatore, Tamil Nadu 641011',
    stayType: 'Hosteller',
    usesBus: false,
    busOrHostel: "Kaveri Men's Hostel · Block B, Room 308 (Campus resident)",
    sem: 'Sem V',
    cgpa: '8.92',
    arrears: 0,
    school12: 'PSG Sarvajana Hr. Sec. School',
    board12: 'State Board',
    year12: '2023',
    score12: '94.8%',
    school10: 'PSG Sarvajana Hr. Sec. School',
    board10: 'State Board',
    year10: '2021',
    score10: '96.2%',
    photo:
      'https://lh3.googleusercontent.com/aida/ALJJyrAjVh-aHYf1rEhf44VNGi3jnpwFE9eAieMM7h8Xx1Ot8fQK4F58k8AMDJ4bdQVHYr4yRCRdocZmJHrc0tXMUSAwSZSeBHIJlaI0A6lkkNjo5kcEPy_akRQ99kctNZFb14Chvbra1xifdeLAR0P38simY7bQFqjbGnEpuiJ2bo140wS5Jkk9hVq1pGOmigIUVAgvAvrrg3KTl9g6uvKKbuLze7Xv-ymhQHtUdbeWiel8cAMBtdlTVw',
    customValues: {
      bloodGroup: 'O+',
      collegeEmail: 'aarav.23cs004@engg.edu',
    },
  },
  {
    id: 's2',
    ownerId: 'local-preview',
    studentUid: '',
    name: 'Kavya Krishnan',
    regNo: '711523104028',
    rollNo: '23CS028',
    mobile: '+91 97890 45112',
    parentMobile: '+91 94422 71034',
    address: '18, 5th Street, Tatabad, Gandhipuram, Coimbatore, Tamil Nadu 641012',
    stayType: 'Day scholar',
    usesBus: true,
    busOrHostel: 'College Bus Route 04 — Gandhipuram Central (Stop: Cross Cut Rd)',
    sem: 'Sem V',
    cgpa: '9.34',
    arrears: 0,
    school12: 'Avila Convent Matriculation Hr. Sec. School',
    board12: 'State Board',
    year12: '2023',
    score12: '97.1%',
    school10: 'Avila Convent Matriculation Hr. Sec. School',
    board10: 'State Board',
    year10: '2021',
    score10: '98.0%',
    photo:
      'https://lh3.googleusercontent.com/aida/ALJJyrDuD5T3iVL-K_uNyUPTIQpZyEtEpQx4Pe2E7OROgfIoSyqSUQJ4d441oOQN38oRguJcHbXLC92tgjJeuZ_BSJsRR802o2fvLkqUwJzhWAwu-FUZNi33vZPqPj1C74w6aLU-kP00poquqfPKH8Ot_u19Zb5bNUT76BuxOvoxua3XynfCaJL9T-gfiU9VDmazGU9_s75E1UoVHG_bjPwjbK0miSr0Rs3JqX6OAYS0jRDNDASNOjjuHg',
    customValues: {
      bloodGroup: 'B+',
      collegeEmail: 'kavya.23cs028@engg.edu',
    },
  },
  {
    id: 's3',
    ownerId: 'local-preview',
    studentUid: '',
    name: 'Rohan Menon',
    regNo: '711523104041',
    rollNo: '23CS041',
    mobile: '+91 98942 66310',
    parentMobile: '+91 94430 19822',
    address: '104, Kalidas Road, Ramnagar, Coimbatore, Tamil Nadu 641009',
    stayType: 'Day scholar',
    usesBus: true,
    busOrHostel: 'College Bus Route 11 — RS Puram & Ramnagar (Stop: Flower Market)',
    sem: 'Sem V',
    cgpa: '8.45',
    arrears: 0,
    school12: 'Lisieux Matriculation Hr. Sec. School',
    board12: 'CBSE',
    year12: '2023',
    score12: '91.5%',
    school10: 'Lisieux Matriculation Hr. Sec. School',
    board10: 'CBSE',
    year10: '2021',
    score10: '93.4%',
    photo:
      'https://lh3.googleusercontent.com/aida/ALJJyrDWN6U354dCx2mUO8Hcx5n_4kpZfh6jzPnLy5iAxO2CeprkjNp7MqOJ_vwNsQLzhAhudthc3PvaeTaGz15Psls0PjhNmZNMVGnkZPfk6jR8qLPdys0OWySqQWe1RE1kEMqvDvkb7xBqpaY5sdz0ImsTPusdINMQm3ZEJO-TivfkgQNZ-haeb98vaRCIoSuiGbsFTX9LwOXz1e78HEfHdPaxVykc-0Bo32ongTeXhtJqZ91BaNSCOw',
    customValues: {
      bloodGroup: 'A+',
      collegeEmail: 'rohan.23cs041@engg.edu',
    },
  },
  {
    id: 's4',
    ownerId: 'local-preview',
    studentUid: '',
    name: 'Meera Natarajan',
    regNo: '711523104033',
    rollNo: '23CS033',
    mobile: '+91 96775 30918',
    parentMobile: '+91 98422 51190',
    address: '7, Temple View Enclave, Srirangam, Tiruchirappalli, Tamil Nadu 620006',
    stayType: 'Hosteller',
    usesBus: false,
    busOrHostel: "Yamuna Women's Hostel · Wing A, Room 214 (Campus resident)",
    sem: 'Sem V',
    cgpa: '9.12',
    arrears: 0,
    school12: 'SRV Matriculation Hr. Sec. School, Samayapuram',
    board12: 'State Board',
    year12: '2023',
    score12: '95.6%',
    school10: 'Campion Anglo-Indian Hr. Sec. School',
    board10: 'ICSE',
    year10: '2021',
    score10: '94.2%',
    photo:
      'https://lh3.googleusercontent.com/aida/ALJJyrDsFfGjGMNrrPmj1zjutQ4T3bXNPykrQxNZyrQC0zOx-eujzBd8PB04lDgfOWnauD8TYaZC6ZEbNYe8rFwkMYn-o8ogHfPLwXFswp6LxFYV0QdC21SIhQ6CZ2qdwDv7HtWeQkl_Pyvxb_oivZuzf0kNGOOGkt_dFa458qslNO7pw7YrhV2UaygCFPu8JDUX71ZRbIF72zWXb_-X528cx3Ba0r-cKbCwd2RjbRTwP78S6Q1vR8BA',
    customValues: {
      bloodGroup: 'AB+',
      collegeEmail: 'meera.23cs033@engg.edu',
    },
  },
  {
    id: 's5',
    ownerId: 'local-preview',
    studentUid: '',
    name: 'Vikramaditya Rao',
    regNo: '711523104059',
    rollNo: '23CS059',
    mobile: '+91 99441 82004',
    parentMobile: '+91 94433 60219',
    address: '29, Fairlands Main Road, Salem, Tamil Nadu 636016',
    stayType: 'Hosteller',
    usesBus: false,
    busOrHostel: "Kaveri Men's Hostel · Block C, Room 112 (Campus resident)",
    sem: 'Sem V',
    cgpa: '7.88',
    arrears: 1,
    school12: 'Holy Cross Matriculation Hr. Sec. School, Salem',
    board12: 'State Board',
    year12: '2023',
    score12: '88.4%',
    school10: 'Holy Cross Matriculation Hr. Sec. School, Salem',
    board10: 'State Board',
    year10: '2021',
    score10: '90.6%',
    photo:
      'https://lh3.googleusercontent.com/aida/ALJJyrAnEXJ99tfxeMgM4KPHUqhR6dYw7Ofpzg0lQKtKrtiAa5IZNlTiMJlGqbuB2pDQJKTzJ-q7hE5kHyviQEPceBB_Q_vd4tRVovMWTHBlPQAWjyKLs1fduwTbTWcrAOy-qwl8gzzKWmEw_1TTR7jCo5gVQqqCR062A2nTVfXS6P6Yj4gonDOySElsuvWF3r78qzMLr2M4ZNE949nsNk_VQJXO9QvuUrJPuBJ-jKQRJnGMrBbvCt5igWU',
    customValues: {
      bloodGroup: 'O-',
      collegeEmail: 'vikram.23cs059@engg.edu',
    },
  },
  {
    id: 's6',
    ownerId: 'local-preview',
    studentUid: '',
    name: 'Ananya Deshmukh',
    regNo: '711523104012',
    rollNo: '23CS012',
    mobile: '+91 98430 77419',
    parentMobile: '+91 98431 77410',
    address: '62, Avinashi Road, Peelamedu, Coimbatore, Tamil Nadu 641004',
    stayType: 'Day scholar',
    usesBus: false,
    busOrHostel: 'Own transport (Lives 1.8 km from campus — College bus not availed)',
    sem: 'Sem V',
    cgpa: '8.67',
    arrears: 0,
    school12: 'Bharatiya Vidya Bhavan Public School',
    board12: 'CBSE',
    year12: '2023',
    score12: '93.2%',
    school10: 'Bharatiya Vidya Bhavan Public School',
    board10: 'CBSE',
    year10: '2021',
    score10: '95.8%',
    photo:
      'https://lh3.googleusercontent.com/aida/ALJJyrAhdDZKphCfNOf0SXBCWtMgN_1jn_5snpeTtffj8hXD7m_CUz5_THndA-TXXxWIlWFb5DHOxAOAf9rHr51FqS9UoEU-h-jDHrwx-77vhv-Q4CAXy3lIWJ7AwpdM1eXjvWu5vX_9sCEIswZjuNgN6ciHHFyiPt7MjysQCTXzrs5u5-I55DG037KSST_kgVinjJqRjbwkZebA3gPjLScsoI1y0ihasMC63coGlUK6cV-KGKuXE9tdSwk',
    customValues: {
      bloodGroup: 'A-',
      collegeEmail: 'ananya.23cs012@engg.edu',
    },
  },
];

/**
 * Resizes and compresses an uploaded portrait to a compact 160x160 JPEG data URI
 * so it stays well under Firestore's 25KB photo constraint while looking crisp in circular avatars.
 */
export function compressPortraitFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result.slice(0, 24000) : DEFAULT_STUDENT_PHOTO);
          return;
        }
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
        const compressed = canvas.toDataURL('image/jpeg', 0.72);
        resolve(compressed);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
