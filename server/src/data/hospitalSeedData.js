export const DEPARTMENT_DIRECTORY = [
  {
    name: "General Medicine",
    description: "Primary adult healthcare, fevers, infections, and chronic condition management."
  },
  {
    name: "Cardiology",
    description: "Heart and vascular evaluation, ECG, blood pressure, and cardiac care."
  },
  {
    name: "Dermatology",
    description: "Diagnosis and care for skin, hair, scalp, and nail conditions."
  },
  {
    name: "Neurology",
    description: "Brain, spinal cord, headache, migraine, and nervous system care."
  },
  {
    name: "Orthopedics",
    description: "Bone, joint, spine, sports injury, and musculoskeletal treatment."
  },
  {
    name: "Pediatrics",
    description: "Medical care, immunizations, and developmental support for infants and children."
  },
  {
    name: "Gynecology & Obstetrics",
    description: "Women's reproductive health, prenatal care, and maternity consultations."
  },
  {
    name: "ENT",
    description: "Ear, nose, throat, sinus, hearing, and voice disorder care."
  },
  {
    name: "Ophthalmology",
    description: "Comprehensive eye exams, vision care, and ocular condition treatment."
  },
  {
    name: "Psychiatry",
    description: "Mental health support, stress, sleep, anxiety, and mood consultations."
  },
  {
    name: "Gastroenterology",
    description: "Digestive tract, stomach, liver, and gastrointestinal health."
  },
  {
    name: "Urology",
    description: "Urinary tract, bladder, kidney stone, and urological care."
  },
  {
    name: "Nephrology",
    description: "Kidney function management, hypertension, and renal consultations."
  },
  {
    name: "Pulmonology",
    description: "Respiratory system, asthma, chronic cough, and lung care."
  },
  {
    name: "Oncology",
    description: "Comprehensive cancer screening, counseling, and oncology care."
  },
  {
    name: "Endocrinology",
    description: "Diabetes, thyroid, hormonal, and metabolic disorder care."
  },
  {
    name: "Dental",
    description: "Oral hygiene, dental checkups, root canal, and gum care."
  },
  {
    name: "Physiotherapy",
    description: "Physical rehabilitation, posture therapy, and post-injury recovery."
  },
  {
    name: "General Surgery",
    description: "Surgical evaluations, minor procedures, and post-operative follow-ups."
  },
  {
    name: "Neurosurgery",
    description: "Surgical consultation for cranial, spine, and peripheral nerve conditions."
  },
  {
    name: "Cardiothoracic Surgery",
    description: "Surgical care for heart, lung, and chest conditions."
  },
  {
    name: "Plastic Surgery",
    description: "Reconstructive, burn care, and specialized surgical consultations."
  },
  {
    name: "Rheumatology",
    description: "Arthritis, autoimmune joint pain, and inflammatory care."
  },
  {
    name: "Infectious Diseases",
    description: "Specialized evaluation for viral, bacterial, and tropical infections."
  },
  {
    name: "Emergency Medicine",
    description: "Urgent triage and acute medical stabilization services."
  },
  {
    name: "Radiology",
    description: "Diagnostic imaging review including X-ray, ultrasound, CT, and MRI."
  },
  {
    name: "Pathology",
    description: "Laboratory diagnostics, blood panels, biopsy, and clinical pathology."
  },
  {
    name: "Dermatologic Surgery",
    description: "Procedural dermatology, mole excision, and specialized skin surgery."
  }
];

export const SAMPLE_HOSPITALS = [
  {
    hospitalId: "CC-HSP-OD-001",
    name: "AIIMS Bhubaneswar",
    city: "Bhubaneswar",
    state: "Odisha",
    address: "Sijua, Patrapada, Bhubaneswar, Odisha 751019",
    type: "Government",
    departments: [
      "General Medicine",
      "Cardiology",
      "Dermatology",
      "Neurology",
      "Orthopedics",
      "Pediatrics",
      "Gynecology & Obstetrics",
      "ENT",
      "Ophthalmology",
      "Psychiatry",
      "Gastroenterology",
      "Urology",
      "Nephrology",
      "Pulmonology",
      "Oncology",
      "Endocrinology",
      "Dental",
      "Physiotherapy",
      "General Surgery",
      "Neurosurgery",
      "Cardiothoracic Surgery",
      "Plastic Surgery",
      "Rheumatology",
      "Infectious Diseases",
      "Emergency Medicine",
      "Radiology",
      "Pathology",
      "Dermatologic Surgery"
    ],
    consultationModes: ["In-person", "Online"],
    isSampleDirectory: true,
    isActive: true
  },
  {
    hospitalId: "CC-HSP-OD-002",
    name: "Capital Hospital, Bhubaneswar",
    city: "Bhubaneswar",
    state: "Odisha",
    address: "Unit 6, Ekamra Marg, Bhubaneswar, Odisha 751001",
    type: "Government",
    departments: [
      "General Medicine",
      "Cardiology",
      "Dermatology",
      "Orthopedics",
      "Pediatrics",
      "Gynecology & Obstetrics",
      "ENT",
      "Ophthalmology",
      "Dental",
      "General Surgery",
      "Emergency Medicine",
      "Pathology"
    ],
    consultationModes: ["In-person"],
    isSampleDirectory: true,
    isActive: true
  },
  {
    hospitalId: "CC-HSP-OD-003",
    name: "SUM Ultimate Medicare",
    city: "Bhubaneswar",
    state: "Odisha",
    address: "K-8, Kalinga Nagar, Ghatikia, Bhubaneswar, Odisha 751003",
    type: "Private",
    departments: [
      "General Medicine",
      "Cardiology",
      "Dermatology",
      "Neurology",
      "Orthopedics",
      "Pediatrics",
      "Gynecology & Obstetrics",
      "Gastroenterology",
      "Urology",
      "Nephrology",
      "Pulmonology",
      "Oncology",
      "Endocrinology",
      "Physiotherapy",
      "Neurosurgery",
      "Cardiothoracic Surgery",
      "Emergency Medicine",
      "Radiology"
    ],
    consultationModes: ["In-person", "Online"],
    isSampleDirectory: true,
    isActive: true
  },
  {
    hospitalId: "CC-HSP-OD-004",
    name: "Kalinga Institute of Medical Sciences (KIMS)",
    city: "Bhubaneswar",
    state: "Odisha",
    address: "Kushabhadra Campus, Patia, Bhubaneswar, Odisha 751024",
    type: "Private",
    departments: [
      "General Medicine",
      "Cardiology",
      "Dermatology",
      "Neurology",
      "Orthopedics",
      "Pediatrics",
      "Gynecology & Obstetrics",
      "ENT",
      "Ophthalmology",
      "Psychiatry",
      "Gastroenterology",
      "Urology",
      "Nephrology",
      "Pulmonology",
      "Endocrinology",
      "Dental",
      "General Surgery",
      "Rheumatology",
      "Radiology",
      "Pathology"
    ],
    consultationModes: ["In-person", "Online"],
    isSampleDirectory: true,
    isActive: true
  },
  {
    hospitalId: "CC-HSP-OD-005",
    name: "Hi-Tech Medical College and Hospital",
    city: "Bhubaneswar",
    state: "Odisha",
    address: "Health Park, Pandara, Rasulgarh, Bhubaneswar, Odisha 751025",
    type: "Private",
    departments: [
      "General Medicine",
      "Cardiology",
      "Dermatology",
      "Orthopedics",
      "Pediatrics",
      "Gynecology & Obstetrics",
      "ENT",
      "Ophthalmology",
      "Urology",
      "Pulmonology",
      "Dental",
      "General Surgery",
      "Emergency Medicine"
    ],
    consultationModes: ["In-person"],
    isSampleDirectory: true,
    isActive: true
  },
  {
    hospitalId: "CC-HSP-OD-006",
    name: "AMRI Hospitals, Bhubaneswar",
    city: "Bhubaneswar",
    state: "Odisha",
    address: "Plot No. 1, Khandagiri, Bhubaneswar, Odisha 751030",
    type: "Private",
    departments: [
      "General Medicine",
      "Cardiology",
      "Neurology",
      "Orthopedics",
      "Pediatrics",
      "Gynecology & Obstetrics",
      "Gastroenterology",
      "Urology",
      "Nephrology",
      "Pulmonology",
      "Oncology",
      "Neurosurgery",
      "Cardiothoracic Surgery",
      "Emergency Medicine"
    ],
    consultationModes: ["In-person", "Online"],
    isSampleDirectory: true,
    isActive: true
  },
  {
    hospitalId: "CC-HSP-OD-007",
    name: "Apollo Hospitals, Bhubaneswar",
    city: "Bhubaneswar",
    state: "Odisha",
    address: "Plot No. 251, Sainik School Road, Unit 15, Bhubaneswar, Odisha 751005",
    type: "Private",
    departments: [
      "General Medicine",
      "Cardiology",
      "Dermatology",
      "Neurology",
      "Orthopedics",
      "Pediatrics",
      "Gynecology & Obstetrics",
      "ENT",
      "Gastroenterology",
      "Urology",
      "Nephrology",
      "Pulmonology",
      "Oncology",
      "Endocrinology",
      "Neurosurgery",
      "Cardiothoracic Surgery",
      "Plastic Surgery",
      "Rheumatology",
      "Emergency Medicine",
      "Radiology"
    ],
    consultationModes: ["In-person", "Online"],
    isSampleDirectory: true,
    isActive: true
  },
  {
    hospitalId: "CC-HSP-OD-008",
    name: "Manipal Hospitals, Bhubaneswar",
    city: "Bhubaneswar",
    state: "Odisha",
    address: "Khandagiri Square, NH-16, Bhubaneswar, Odisha 751030",
    type: "Private",
    departments: [
      "General Medicine",
      "Cardiology",
      "Dermatology",
      "Neurology",
      "Orthopedics",
      "Pediatrics",
      "Gynecology & Obstetrics",
      "Gastroenterology",
      "Urology",
      "Nephrology",
      "Pulmonology",
      "Endocrinology",
      "Physiotherapy",
      "General Surgery",
      "Emergency Medicine"
    ],
    consultationModes: ["In-person", "Online"],
    isSampleDirectory: true,
    isActive: true
  },
  {
    hospitalId: "CC-HSP-OD-009",
    name: "SCB Medical College and Hospital, Cuttack",
    city: "Cuttack",
    state: "Odisha",
    address: "Mangalabag, Cuttack, Odisha 753007",
    type: "Government",
    departments: [
      "General Medicine",
      "Cardiology",
      "Dermatology",
      "Neurology",
      "Orthopedics",
      "Pediatrics",
      "Gynecology & Obstetrics",
      "ENT",
      "Ophthalmology",
      "Psychiatry",
      "Gastroenterology",
      "Urology",
      "Nephrology",
      "Pulmonology",
      "Oncology",
      "Endocrinology",
      "General Surgery",
      "Neurosurgery",
      "Plastic Surgery",
      "Infectious Diseases",
      "Emergency Medicine",
      "Radiology",
      "Pathology"
    ],
    consultationModes: ["In-person"],
    isSampleDirectory: true,
    isActive: true
  },
  {
    hospitalId: "CC-HSP-OD-010",
    name: "MKCG Medical College and Hospital, Berhampur",
    city: "Berhampur",
    state: "Odisha",
    address: "Brahmapur, Ganjam, Odisha 760004",
    type: "Government",
    departments: [
      "General Medicine",
      "Cardiology",
      "Dermatology",
      "Orthopedics",
      "Pediatrics",
      "Gynecology & Obstetrics",
      "ENT",
      "Ophthalmology",
      "Psychiatry",
      "Urology",
      "General Surgery",
      "Emergency Medicine",
      "Radiology",
      "Pathology"
    ],
    consultationModes: ["In-person"],
    isSampleDirectory: true,
    isActive: true
  },
  {
    hospitalId: "CC-HSP-OD-011",
    name: "VIMSAR, Burla",
    city: "Sambalpur",
    state: "Odisha",
    address: "Burla, Sambalpur, Odisha 768017",
    type: "Government",
    departments: [
      "General Medicine",
      "Cardiology",
      "Dermatology",
      "Neurology",
      "Orthopedics",
      "Pediatrics",
      "Gynecology & Obstetrics",
      "ENT",
      "Ophthalmology",
      "Psychiatry",
      "Urology",
      "General Surgery",
      "Emergency Medicine",
      "Pathology"
    ],
    consultationModes: ["In-person"],
    isSampleDirectory: true,
    isActive: true
  },
  {
    hospitalId: "CC-HSP-OD-012",
    name: "CARE Hospitals, Bhubaneswar",
    city: "Bhubaneswar",
    state: "Odisha",
    address: "Plot No. 324, Prachi Enclave, Chandrasekharpur, Bhubaneswar, Odisha 751016",
    type: "Private",
    departments: [
      "General Medicine",
      "Cardiology",
      "Neurology",
      "Orthopedics",
      "Pediatrics",
      "Gynecology & Obstetrics",
      "Gastroenterology",
      "Urology",
      "Nephrology",
      "Pulmonology",
      "Physiotherapy",
      "Emergency Medicine"
    ],
    consultationModes: ["In-person", "Online"],
    isSampleDirectory: true,
    isActive: true
  },
  {
    hospitalId: "CC-HSP-OD-013",
    name: "Utkal Hospital, Bhubaneswar",
    city: "Bhubaneswar",
    state: "Odisha",
    address: "Niladri Vihar, Chandrasekharpur, Bhubaneswar, Odisha 751021",
    type: "Private",
    departments: [
      "General Medicine",
      "Cardiology",
      "Dermatology",
      "Orthopedics",
      "Pediatrics",
      "Gynecology & Obstetrics",
      "ENT",
      "Urology",
      "Oncology",
      "General Surgery",
      "Emergency Medicine"
    ],
    consultationModes: ["In-person", "Online"],
    isSampleDirectory: true,
    isActive: true
  },
  {
    hospitalId: "CC-HSP-OD-014",
    name: "Ispat General Hospital, Rourkela",
    city: "Rourkela",
    state: "Odisha",
    address: "Sector 19, Rourkela, Sundargarh, Odisha 769005",
    type: "Government",
    departments: [
      "General Medicine",
      "Cardiology",
      "Dermatology",
      "Orthopedics",
      "Pediatrics",
      "Gynecology & Obstetrics",
      "ENT",
      "Ophthalmology",
      "Dental",
      "General Surgery",
      "Emergency Medicine"
    ],
    consultationModes: ["In-person"],
    isSampleDirectory: true,
    isActive: true
  },
  {
    hospitalId: "CC-HSP-IN-015",
    name: "AIIMS New Delhi",
    city: "New Delhi",
    state: "Delhi",
    address: "Sri Aurobindo Marg, Ansari Nagar, New Delhi 110029",
    type: "Government",
    departments: [
      "General Medicine",
      "Cardiology",
      "Dermatology",
      "Neurology",
      "Orthopedics",
      "Pediatrics",
      "Gynecology & Obstetrics",
      "ENT",
      "Ophthalmology",
      "Psychiatry",
      "Gastroenterology",
      "Urology",
      "Nephrology",
      "Pulmonology",
      "Oncology",
      "Endocrinology",
      "Neurosurgery",
      "Cardiothoracic Surgery",
      "Rheumatology",
      "Infectious Diseases",
      "Emergency Medicine",
      "Dermatologic Surgery"
    ],
    consultationModes: ["In-person", "Online"],
    isSampleDirectory: true,
    isActive: true
  }
];
