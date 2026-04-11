// src/data/hospitalsData.js
// Real Kathmandu Valley hospitals with coordinates
// Replace blood stock with live data from your Laravel API

export const HOSPITALS = [
  {
    id: 1,
    name: "Bir Hospital",
    nameNp: "वीर अस्पताल",
    address: "Mahabouddha, Kathmandu",
    lat: 27.7006,
    lng: 85.3130,
    phone: "01-4221119",
    type: "Government",
    bloodBank: true,
    blood: { "A+": 8, "A-": 2, "B+": 5, "B-": 0, "AB+": 3, "AB-": 1, "O+": 10, "O-": 1 },
  },
  {
    id: 2,
    name: "Patan Hospital",
    nameNp: "पाटन अस्पताल",
    address: "Lagankhel, Lalitpur",
    lat: 27.6644,
    lng: 85.3180,
    phone: "01-5522266",
    type: "Government",
    bloodBank: true,
    blood: { "A+": 4, "A-": 0, "B+": 7, "B-": 2, "AB+": 1, "AB-": 0, "O+": 6, "O-": 0 },
  },
  {
    id: 3,
    name: "Tribhuvan University Teaching Hospital (TUTH)",
    nameNp: "त्रिभुवन विश्वविद्यालय शिक्षण अस्पताल",
    address: "Maharajgunj, Kathmandu",
    lat: 27.7367,
    lng: 85.3315,
    phone: "01-4412505",
    type: "Government",
    bloodBank: true,
    blood: { "A+": 12, "A-": 3, "B+": 9, "B-": 1, "AB+": 5, "AB-": 2, "O+": 15, "O-": 3 },
  },
  {
    id: 4,
    name: "Grande International Hospital",
    nameNp: "ग्राण्डे अन्तर्राष्ट्रिय अस्पताल",
    address: "Tokha, Kathmandu",
    lat: 27.7484,
    lng: 85.3226,
    phone: "01-5159266",
    type: "Private",
    bloodBank: true,
    blood: { "A+": 6, "A-": 1, "B+": 3, "B-": 0, "AB+": 2, "AB-": 1, "O+": 8, "O-": 0 },
  },
  {
    id: 5,
    name: "Norvic International Hospital",
    nameNp: "नर्भिक अन्तर्राष्ट्रिय अस्पताल",
    address: "Thapathali, Kathmandu",
    lat: 27.6933,
    lng: 85.3168,
    phone: "01-5970032",
    type: "Private",
    bloodBank: true,
    blood: { "A+": 3, "A-": 0, "B+": 2, "B-": 0, "AB+": 1, "AB-": 0, "O+": 5, "O-": 1 },
  },
  {
    id: 6,
    name: "Nepal Red Cross Blood Bank",
    nameNp: "नेपाल रेडक्रस रक्त बैंक",
    address: "Kalimati, Kathmandu",
    lat: 27.6960,
    lng: 85.2980,
    phone: "01-4270650",
    type: "Blood Bank",
    bloodBank: true,
    blood: { "A+": 20, "A-": 5, "B+": 18, "B-": 4, "AB+": 8, "AB-": 2, "O+": 25, "O-": 5 },
  },
  {
    id: 7,
    name: "Bhaktapur Hospital",
    nameNp: "भक्तपुर अस्पताल",
    address: "Dudhpati, Bhaktapur",
    lat: 27.6711,
    lng: 85.4286,
    phone: "01-6610798",
    type: "Government",
    bloodBank: true,
    blood: { "A+": 2, "A-": 0, "B+": 4, "B-": 0, "AB+": 1, "AB-": 0, "O+": 3, "O-": 0 },
  },
  {
    id: 8,
    name: "Mediciti Hospital",
    nameNp: "मेडिसिटी अस्पताल",
    address: "Sinamangal, Kathmandu",
    lat: 27.6943,
    lng: 85.3483,
    phone: "01-4468647",
    type: "Private",
    bloodBank: false,
    blood: { "A+": 0, "A-": 0, "B+": 1, "B-": 0, "AB+": 0, "AB-": 0, "O+": 2, "O-": 0 },
  },
];

// Helper: get total units of a specific blood group across all hospitals
export const getTotalBlood = (bloodGroup) =>
  HOSPITALS.reduce((sum, h) => sum + (h.blood[bloodGroup] ?? 0), 0);

// Helper: hospitals that have a specific blood group in stock
export const getHospitalsWithBlood = (bloodGroup) =>
  HOSPITALS.filter(h => (h.blood[bloodGroup] ?? 0) > 0);
