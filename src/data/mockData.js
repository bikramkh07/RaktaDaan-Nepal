// src/data/mockData.js
export const BLOOD_GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];

// ── Province / District / City ────────────────────────────────
export const PROVINCES_DATA = {
  en: [
    { name:"Koshi", districts:[
      { name:"Sunsari",       cities:["Itahari","Dharan","Inaruwa","Duhabi","Barahkshetra"] },
      { name:"Morang",        cities:["Biratnagar","Urlabari","Pathari","Rangeli","Sundar Haraicha"] },
      { name:"Jhapa",         cities:["Birtamod","Bhadrapur","Damak","Mechinagar","Kankai"] },
      { name:"Ilam",          cities:["Ilam","Barbote","Phikkal","Mai"] },
      { name:"Taplejung",     cities:["Taplejung","Phungling","Suketar"] },
      { name:"Sankhuwasabha", cities:["Chainpur","Khandbari","Madi"] },
      { name:"Solukhumbu",    cities:["Salleri","Namche Bazaar","Phaplu"] },
      { name:"Okhaldhunga",   cities:["Okhaldhunga","Siddhicharan"] },
      { name:"Khotang",       cities:["Diktel","Halesi"] },
      { name:"Udayapur",      cities:["Gaighat","Triyuga","Beltar"] },
    ]},
    { name:"Madhesh", districts:[
      { name:"Saptari",   cities:["Rajbiraj","Kanchanpur","Hanumannagar"] },
      { name:"Siraha",    cities:["Lahan","Siraha","Golbazar","Mirchaiya"] },
      { name:"Dhanusha",  cities:["Janakpur","Dhalkebar","Mithila"] },
      { name:"Mahottari", cities:["Jaleshwor","Bardibas","Gaushala"] },
      { name:"Sarlahi",   cities:["Malangwa","Lalbandi","Haripur"] },
      { name:"Rautahat",  cities:["Gaur","Chandrapur","Baudhimai"] },
      { name:"Bara",      cities:["Kalaiya","Nijgadh","Simraungadh","Jitpur Simara"] },
      { name:"Parsa",     cities:["Birgunj","Pokhariya","Bahudarmai"] },
    ]},
    { name:"Bagmati", districts:[
      { name:"Kathmandu",      cities:["Thamel","Baneshwor","Koteshwor","Baluwatar","Chabahil","Maharajgunj","New Baneshwor","Budhanilkantha","Kalanki","Kirtipur","Gongabu","Naxal","Mahabouddha","Lalitpur Road"] },
      { name:"Lalitpur",       cities:["Patan","Jawalakhel","Pulchowk","Lagankhel","Satdobato","Godawari","Tikathali"] },
      { name:"Bhaktapur",      cities:["Suryabinayak","Madhyapur Thimi","Changunarayan","Bhaktapur City"] },
      { name:"Makwanpur",      cities:["Hetauda","Thaha","Manahari","Raksirang"] },
      { name:"Kavrepalanchok", cities:["Dhulikhel","Banepa","Panauti","Khopasi"] },
      { name:"Sindhuli",       cities:["Sindhulimadhi","Kamalamai","Dudhouli"] },
      { name:"Ramechhap",      cities:["Manthali","Ramechhap"] },
      { name:"Dolakha",        cities:["Charikot","Jiri","Bhimeshwor"] },
      { name:"Sindhupalchok",  cities:["Chautara","Melamchi","Bahrabise"] },
      { name:"Rasuwa",         cities:["Dhunche","Syabrubesi"] },
      { name:"Nuwakot",        cities:["Bidur","Belkot","Tadi"] },
      { name:"Dhading",        cities:["Nilkantha","Dhading Besi","Benighat"] },
      { name:"Chitwan",        cities:["Bharatpur","Narayangadh","Ratnanagar","Madi","Gitanagar"] },
    ]},
    { name:"Gandaki", districts:[
      { name:"Kaski",    cities:["Pokhara","Lekhnath","Birauta","Hemja","Annapurna"] },
      { name:"Lamjung",  cities:["Besisahar","Khudi","Sundarbazar"] },
      { name:"Tanahun",  cities:["Damauli","Bandipur","Bhimad"] },
      { name:"Syangja",  cities:["Putalibazar","Waling","Galyang"] },
      { name:"Parbat",   cities:["Kushma","Parbat","Jaljala"] },
      { name:"Baglung",  cities:["Baglung","Dhorpatan","Jaimini"] },
      { name:"Myagdi",   cities:["Beni","Darbang","Malika"] },
      { name:"Mustang",  cities:["Jomsom","Lo Manthang","Kagbeni"] },
      { name:"Manang",   cities:["Chame","Manang","Ngawal"] },
      { name:"Nawalpur", cities:["Kawasoti","Devchuli","Bulingtar"] },
      { name:"Gorkha",   cities:["Gorkha","Arughat","Palungtar"] },
    ]},
    { name:"Lumbini", districts:[
      { name:"Rupandehi",          cities:["Bhairahawa","Butwal","Siddharthanagar","Sunwal","Tilottama"] },
      { name:"Kapilvastu",         cities:["Taulihawa","Kapilvastu","Banganga"] },
      { name:"Nawalparasi (West)", cities:["Bardaghat","Sunwal","Ramgram"] },
      { name:"Palpa",              cities:["Tansen","Palpa","Rambha"] },
      { name:"Arghakhanchi",       cities:["Sandhikharka","Sitganga"] },
      { name:"Gulmi",              cities:["Tamghas","Resunga","Musikot"] },
      { name:"Pyuthan",            cities:["Pyuthan","Swargadwari"] },
      { name:"Rolpa",              cities:["Liwang","Rolpa","Thabang"] },
      { name:"Dang",               cities:["Tulsipur","Ghorahi","Lamahi"] },
      { name:"Banke",              cities:["Nepalgunj","Kohalpur","Narainapur"] },
      { name:"Bardiya",            cities:["Gulariya","Thakurbaba","Bansgadhi"] },
    ]},
    { name:"Karnali", districts:[
      { name:"Surkhet",  cities:["Birendranagar","Gurbhakot","Bheriganga"] },
      { name:"Dailekh",  cities:["Narayan","Dullu","Chamunda"] },
      { name:"Jajarkot", cities:["Khalanga","Bheri"] },
      { name:"Salyan",   cities:["Salyan","Shaarda","Kapurkot"] },
      { name:"Dolpa",    cities:["Dunai","Jagdula"] },
      { name:"Humla",    cities:["Simikot","Muchu"] },
      { name:"Jumla",    cities:["Chandannath","Jumla"] },
      { name:"Kalikot",  cities:["Manma","Pachaljharana"] },
      { name:"Mugu",     cities:["Gamgadhi","Soru"] },
    ]},
    { name:"Sudurpashchim", districts:[
      { name:"Kailali",    cities:["Dhangadhi","Tikapur","Godawari","Lamki Chuha","Bhajani"] },
      { name:"Kanchanpur", cities:["Mahendranagar","Bedkot","Shuklaphanta","Bhimdatta"] },
      { name:"Dadeldhura", cities:["Amargadhi","Parashuram","Aalital"] },
      { name:"Doti",       cities:["Silgadhi","Dipayal","Purbichauki"] },
      { name:"Achham",     cities:["Mangalsen","Bannigadhi","Ramaroshan"] },
      { name:"Bajhang",    cities:["Chainpur","Bungal","Kedarsyu"] },
      { name:"Bajura",     cities:["Martadi","Budhinanda","Triveni"] },
      { name:"Baitadi",    cities:["Dasharathchand","Patan","Melauli"] },
      { name:"Darchula",   cities:["Darchula","Marma","Khalanga"] },
    ]},
  ]
};

export const PROVINCES = { en: PROVINCES_DATA.en.map(p=>p.name) };
export const DISTRICTS = {
  en: PROVINCES_DATA.en.flatMap(p => p.districts.map(d => d.name)),
  np: PROVINCES_DATA.en.flatMap(p => p.districts.map(d => d.name))
};


export const getDistricts = (prov)      => PROVINCES_DATA.en.find(p=>p.name===prov)?.districts.map(d=>d.name) ?? [];
export const getCities    = (prov,dist) => PROVINCES_DATA.en.find(p=>p.name===prov)?.districts.find(d=>d.name===dist)?.cities ?? [];

// ── DONOR accounts — with verified lat/lng ────────────────────
export const DONOR_ACCOUNTS = [
  { id:1, role:"donor", name:"Bikram Khadka",  phone:"9841234567", email:"bikram@gmail.com",   password:"bikram123",   blood:"B+",  district:"Kathmandu", city:"Baneshwor",    available:true,  lastDonation:"2024-10-15", distance:2.1, rating:4.8, donations:7,  avatar:"BK", photo:null, lat:27.6915, lng:85.3420 },
  { id:2, role:"donor", name:"Sandeep Amatya", phone:"9851234567", email:"sandeep@gmail.com",  password:"sandeep123",  blood:"O+",  district:"Kathmandu", city:"Thamel",       available:true,  lastDonation:"2024-09-20", distance:3.5, rating:4.5, donations:4,  avatar:"SA", photo:null, lat:27.7153, lng:85.3123 },
  { id:3, role:"donor", name:"Gaurav Sapkota", phone:"9861234567", email:"gaurav@gmail.com",   password:"gaurav123",   blood:"A+",  district:"Lalitpur",  city:"Patan",        available:false, lastDonation:"2025-01-10", distance:5.2, rating:4.9, donations:12, avatar:"GS", photo:null, lat:27.6710, lng:85.3250 },
  { id:4, role:"donor", name:"Gagan Sapkota",  phone:"9871234567", email:"gagan@gmail.com",    password:"gagan123",    blood:"AB+", district:"Bhaktapur", city:"Suryabinayak", available:true,  lastDonation:"2024-08-05", distance:8.7, rating:4.2, donations:3,  avatar:"GG", photo:null, lat:27.6650, lng:85.4350 },
  { id:5, role:"donor", name:"Salin Shrestha", phone:"9881234567", email:"salin@gmail.com",    password:"salin123",    blood:"O-",  district:"Kathmandu", city:"Chabahil",     available:true,  lastDonation:"2024-11-22", distance:1.8, rating:5.0, donations:15, avatar:"SS", photo:null, lat:27.7187, lng:85.3390 },
  { id:6, role:"donor", name:"Achut Rai",      phone:"9891234567", email:"achut@gmail.com",    password:"achut123",    blood:"B-",  district:"Kathmandu", city:"Koteshwor",    available:true,  lastDonation:"2024-12-01", distance:4.4, rating:4.6, donations:5,  avatar:"AR", photo:null, lat:27.6780, lng:85.3480 },
];

// ── SEEKER accounts ───────────────────────────────────────────
export const SEEKER_ACCOUNTS = [
  { id:101, role:"seeker", name:"Bikram Khadka",   phone:"9811111111", email:"bikram.s@gmail.com", password:"bikram123",  district:"Kathmandu", city:"Baneshwor" },
  { id:102, role:"seeker", name:"Sandeep Amatya",  phone:"9822222222", email:"sandeep.s@gmail.com",password:"sandeep123", district:"Lalitpur",  city:"Patan"     },
  { id:103, role:"seeker", name:"Achut Rai",        phone:"9833333333", email:"achut@gmail.com",    password:"achut123",   district:"Bhaktapur", city:"Suryabinayak" },
];

// ── Blood requests — with verified hospital coordinates ───────
export const MOCK_REQUESTS_INIT = [
  { id:1, blood:"B+",  type:"urgent", hospital:"Bir Hospital",    location:"Mahabouddha, KTM",   hoursLeft:3,  posted:"2h ago",  seeker:"Bikram Khadka",   patientName:"Gaurav Sapkota",   patientWard:"Ward 12", compensation:500,  distance:1.2, units:2, condition:"Surgery",           received:false, donorName:null, hospital_lat:27.7006, hospital_lng:85.3130 },
  { id:2, blood:"O+",  type:"normal", hospital:"Grande Hospital", location:"Tokha, Kathmandu",   hoursLeft:24, posted:"5h ago",  seeker:"Sandeep Amatya",  patientName:"Gagan Sapkota",    patientWard:"ICU",     compensation:0,    distance:4.5, units:1, condition:"Post-accident",     received:false, donorName:null, hospital_lat:27.7484, hospital_lng:85.3226 },
  { id:3, blood:"A-",  type:"urgent", hospital:"Norvic Hospital", location:"Thapathali",          hoursLeft:1,  posted:"30m ago", seeker:"Achut Rai",       patientName:"Salin Shrestha",   patientWard:"Ward 5",  compensation:1000, distance:2.8, units:3, condition:"Critical ICU",      received:false, donorName:null, hospital_lat:27.6933, hospital_lng:85.3168 },
  { id:4, blood:"AB-", type:"normal", hospital:"TUTH",            location:"Maharajgunj",         hoursLeft:48, posted:"1d ago",  seeker:"Bikram Khadka",   patientName:"Sandeep Amatya",   patientWard:"Ward 8",  compensation:300,  distance:6.1, units:1, condition:"Thalassemia",       received:false, donorName:null, hospital_lat:27.7367, hospital_lng:85.3315 },
  { id:5, blood:"O-",  type:"urgent", hospital:"Patan Hospital",  location:"Lagankhel, Lalitpur", hoursLeft:2,  posted:"1h ago",  seeker:"Sandeep Amatya",  patientName:"Achut Rai",        patientWard:"Maternity Ward", compensation:800,  distance:5.3, units:4, condition:"Maternal Emergency", received:false, donorName:null, hospital_lat:27.6644, hospital_lng:85.3180 },
];

// ── Hospital ──────────────────────────────────────────────────
export const DEMO_HOSPITAL = { id:"h1", name:"Bir Hospital", email:"blood@birhospital.com" };
export const INITIAL_BLOOD_STOCK = {
  h1: { "A+":8,"A-":2,"B+":5,"B-":0,"AB+":3,"AB-":1,"O+":10,"O-":1 },
};

// ── Notifications ─────────────────────────────────────────────
export const NOTIF_DATA = {
  en: [
    { id:1, type:"blood",    icon:"🩸", title:"Urgent B+ needed nearby",  body:"Bir Hospital needs 2 units within 3 hours. You're 2.1 km away.",         time:"5 min ago",  unread:true  },
    { id:2, type:"whatsapp", icon:"💬", title:"WhatsApp alert sent",       body:"You've been notified via WhatsApp about a matching blood request.",       time:"12 min ago", unread:true  },
    { id:3, type:"blood",    icon:"❤️", title:"Life saved!",               body:"Thanks to your last donation, a patient at TUTH recovered successfully.", time:"2 days ago", unread:false },
    { id:4, type:"blood",    icon:"🩸", title:"O+ needed near you",        body:"Grande Hospital — 4.5 km away. Normal request.",                         time:"3h ago",     unread:false },
    { id:5, type:"whatsapp", icon:"✅", title:"Donation confirmed",         body:"Donor Sandeep Amatya accepted the O+ request at Grande Hospital.",       time:"1h ago",     unread:false },
  ],
  np: [
    { id:1, type:"blood",    icon:"🩸", title:"नजिकमा अत्यावश्यक B+ चाहिएको छ", body:"वीर अस्पताललाई ३ घण्टा भित्र २ युनिट चाहिन्छ।",          time:"५ मिनेट अगाडि",  unread:true  },
    { id:2, type:"whatsapp", icon:"💬", title:"WhatsApp अलर्ट पठाइयो",        body:"मेल भएको रगत अनुरोधको बारेमा WhatsApp मार्फत सूचित गरियो।", time:"१२ मिनेट अगाडि", unread:true  },
    { id:3, type:"blood",    icon:"❤️", title:"जीवन बच्यो!",                  body:"तपाईंको अन्तिम दानको कारण TUTH का बिरामी निको भए।",          time:"२ दिन अगाडि",    unread:false },
    { id:4, type:"blood",    icon:"🩸", title:"नजिकमा O+ चाहिएको छ",           body:"ग्राण्डे अस्पताल — ४.५ किमी टाढा।",                          time:"३ घण्टा अगाडि",  unread:false },
    { id:5, type:"whatsapp", icon:"✅", title:"दान पुष्टि भयो",               body:"दाता सन्दीप अमात्यले O+ अनुरोध स्वीकार गर्नुभयो।",           time:"१ घण्टा अगाडि",  unread:false },
  ]
};
