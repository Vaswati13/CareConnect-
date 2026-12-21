export const DEPARTMENT_SYMPTOMS_MAP = {
  "General Medicine": [
    "Fever",
    "Headache",
    "Weakness",
    "Cough",
    "Cold",
    "Body Pain",
    "Fatigue",
    "Sore Throat",
    "Nausea",
    "Dizziness"
  ],
  Cardiology: [
    "Chest Pain",
    "Shortness of Breath",
    "Palpitations",
    "Dizziness",
    "Swelling in Legs",
    "High Blood Pressure",
    "Fatigue",
    "Irregular Heartbeat"
  ],
  Dermatology: [
    "Skin Rash",
    "Itching",
    "Acne",
    "Skin Irritation",
    "Redness",
    "Dry Skin",
    "Hair Fall",
    "Pigmentation"
  ],
  Neurology: [
    "Severe Headache",
    "Migraine",
    "Dizziness",
    "Numbness or Tingling",
    "Memory Issues",
    "Muscle Weakness",
    "Tremors",
    "Balance Difficulty"
  ],
  Orthopedics: [
    "Joint Pain",
    "Back Pain",
    "Knee Pain",
    "Neck Pain",
    "Swelling in Joint",
    "Muscle Stiffness",
    "Limited Mobility",
    "Sports Injury"
  ],
  Pediatrics: [
    "Fever",
    "Cough",
    "Cold",
    "Poor Appetite",
    "Ear Pain",
    "Vomiting",
    "Diarrhea",
    "Skin Rash"
  ],
  "Gynecology & Obstetrics": [
    "Irregular Periods",
    "Pelvic Pain",
    "Abdominal Cramps",
    "Fatigue",
    "Nausea",
    "Prenatal Checkup",
    "Hormonal Symptoms",
    "Back Pain"
  ],
  ENT: [
    "Ear Pain",
    "Sore Throat",
    "Nasal Congestion",
    "Sinus Pressure",
    "Hearing Difficulty",
    "Hoarse Voice",
    "Sneezing",
    "Dizziness"
  ],
  Ophthalmology: [
    "Blurred Vision",
    "Eye Redness",
    "Eye Pain",
    "Watery Eyes",
    "Itchy Eyes",
    "Light Sensitivity",
    "Dry Eyes",
    "Headache"
  ],
  Psychiatry: [
    "Sleep Disturbance",
    "Anxiety",
    "Low Mood",
    "Stress",
    "Difficulty Concentrating",
    "Restlessness",
    "Fatigue",
    "Appetite Changes"
  ],
  Gastroenterology: [
    "Stomach Pain",
    "Acidity or Heartburn",
    "Bloating",
    "Nausea",
    "Vomiting",
    "Constipation",
    "Diarrhea",
    "Loss of Appetite"
  ],
  Urology: [
    "Frequent Urination",
    "Pain During Urination",
    "Lower Abdominal Pain",
    "Burning Urination",
    "Urinary Urgency",
    "Lower Back Pain",
    "Difficulty Urinating",
    "Blood in Urine"
  ],
  Nephrology: [
    "Swelling in Feet or Face",
    "Frequent Urination",
    "Fatigue",
    "High Blood Pressure",
    "Foamy Urine",
    "Lower Back Pain",
    "Reduced Urine Output"
  ],
  Pulmonology: [
    "Shortness of Breath",
    "Persistent Cough",
    "Wheezing",
    "Chest Tightness",
    "Sputum Production",
    "Fatigue",
    "Nighttime Cough"
  ],
  Oncology: [
    "Unexplained Weight Loss",
    "Persistent Fatigue",
    "Unusual Lump or Swelling",
    "Persistent Pain",
    "Loss of Appetite",
    "Follow-up Screening"
  ],
  Endocrinology: [
    "Excessive Thirst",
    "Frequent Urination",
    "Unexplained Weight Change",
    "Fatigue",
    "Heat or Cold Sensitivity",
    "Hair Thinning",
    "Blood Sugar Fluctuations"
  ],
  Dental: [
    "Toothache",
    "Gum Bleeding",
    "Tooth Sensitivity",
    "Jaw Pain",
    "Swollen Gums",
    "Bad Breath",
    "Routine Dental Checkup"
  ],
  Physiotherapy: [
    "Joint Stiffness",
    "Lower Back Pain",
    "Neck or Shoulder Pain",
    "Muscle Weakness",
    "Post-Injury Recovery",
    "Difficulty Walking"
  ],
  "General Surgery": [
    "Abdominal Pain",
    "Localized Swelling or Lump",
    "Post-Operative Follow-up",
    "Wound Pain",
    "Hernia Discomfort"
  ],
  Neurosurgery: [
    "Severe Back or Neck Pain",
    "Radiating Limb Pain",
    "Persistent Headache",
    "Numbness in Limbs",
    "Post-Surgical Follow-up"
  ],
  "Cardiothoracic Surgery": [
    "Chest Discomfort",
    "Shortness of Breath",
    "Surgical Consultation",
    "Post-Operative Follow-up",
    "Fatigue"
  ],
  "Plastic Surgery": [
    "Scar Revision",
    "Burn Care Follow-up",
    "Wound Healing",
    "Reconstructive Consultation",
    "Skin Lesion Evaluation"
  ],
  Rheumatology: [
    "Joint Pain",
    "Morning Stiffness",
    "Joint Swelling",
    "Fatigue",
    "Muscle Aches",
    "Reduced Joint Flexibility"
  ],
  "Infectious Diseases": [
    "Persistent Fever",
    "Chills",
    "Body Ache",
    "Fatigue",
    "Cough",
    "Rash",
    "Night Sweats"
  ],
  "Emergency Medicine": [
    "Acute Pain",
    "High Fever",
    "Breathing Difficulty",
    "Dizziness",
    "Minor Injury",
    "Sudden Weakness"
  ],
  Radiology: [
    "X-Ray Review",
    "Ultrasound Consultation",
    "CT Scan Review",
    "MRI Review",
    "Diagnostic Imaging Follow-up"
  ],
  Pathology: [
    "Blood Test Review",
    "Biopsy Report Review",
    "Lab Panel Consultation",
    "Routine Health Screening"
  ],
  "Dermatologic Surgery": [
    "Mole Evaluation",
    "Skin Cyst or Growth",
    "Nail Procedure Consultation",
    "Scar Assessment",
    "Post-Procedure Follow-up"
  ]
};

export const DEFAULT_DEPARTMENT_SYMPTOMS = [
  "Pain or Discomfort",
  "Fever",
  "Fatigue or Weakness",
  "Swelling",
  "Follow-up Consultation",
  "Routine Checkup"
];

export function getStructuredDepartmentSymptoms(department) {
  if (!department || typeof department !== "string") {
    return DEFAULT_DEPARTMENT_SYMPTOMS;
  }
  const normalized = department.trim().toLowerCase();
  const matchedKey = Object.keys(DEPARTMENT_SYMPTOMS_MAP).find(
    (key) => key.toLowerCase() === normalized
  );
  return matchedKey
    ? DEPARTMENT_SYMPTOMS_MAP[matchedKey]
    : DEFAULT_DEPARTMENT_SYMPTOMS;
}
