// Mock Data Generation for Pakistan FBR Tax Intelligence Platform
// Version 2 - Enhanced with entity resolution, graph depth, and explainable AI

export interface Citizen {
  id: string;
  cnic: string;
  name: string;
  fatherName: string;
  dateOfBirth: string;
  address: string;
  city: string;
  province: string;
  phone: string[];
  email: string;
  riskScore: number;
  riskLevel: "green" | "yellow" | "orange" | "red";
  isFiler: boolean;
  resolvedFromEntities: string[];
  occupation?: string;
  businessName?: string;
  familyIds?: string[]; // linked family members
}

export interface Property {
  id: string;
  citizenId: string;
  type: "residential" | "commercial" | "land" | "apartment";
  address: string;
  city: string;
  area: number; // sq yards
  estimatedValue: number;
  registrationDate: string;
}

export interface Vehicle {
  id: string;
  citizenId: string;
  make: string;
  model: string;
  year: number;
  registrationNumber: string;
  engineCapacity: number;
  estimatedValue: number;
}

export interface UtilityBill {
  id: string;
  citizenId: string;
  type: "electricity" | "gas" | "water";
  meterNumber: string;
  monthlyAverage: number;
  peakConsumption: number;
  address: string;
}

export interface TaxReturn {
  id: string;
  citizenId: string;
  year: number;
  declaredIncome: number;
  taxPaid: number;
  filingDate: string;
}

// Entity Resolution — fragmented records from different databases
export interface FragmentedRecord {
  id: string;
  rawName: string;       // name as it appears in source
  rawCnic: string;       // possibly masked/partial
  source: "NADRA" | "FBR" | "Excise" | "Land_Registry" | "WAPDA" | "K_Electric" | "SECP";
  sourceId: string;
  address?: string;
  phoneHint?: string;
  resolvedToId?: string; // citizen ID after resolution
  confidence?: number;
}

// Company / shell entity node
export interface CompanyNode {
  id: string;
  name: string;
  registrationNo: string;
  type: "pvt_limited" | "proprietorship" | "partnership" | "ngo";
  directorIds: string[]; // citizen IDs who are directors
  registeredAddress: string;
  city: string;
  annualRevenue?: number;
  taxFiled: boolean;
}

// Shared address cluster (suspicious)
export interface AddressCluster {
  address: string;
  citizenIds: string[];
  vehicleCount: number;
  propertyCount: number;
  riskFlag: boolean;
}

// Graph-level edge for deep relationships
export interface KnowledgeEdge {
  id: string;
  source: string;
  target: string;
  relation: string;
  weight: number; // 0-1 suspicious weight
  isAnomaly: boolean;
}

export interface GraphNode {
  id: string;
  type: "person" | "vehicle" | "property" | "company" | "tax_return" | "utility" | "phone" | "address";
  label: string;
  data: any;
  riskLevel?: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  strength: number;
}

export interface Case {
  id: string;
  title: string;
  citizenId: string;
  citizenName: string;
  status: "open" | "investigating" | "closed" | "escalated";
  priority: "low" | "medium" | "high" | "critical";
  assignedTo: string;
  createdDate: string;
  estimatedRecovery: number;
  notes: string[];
}

// ---- Data tables ----
const pakistaniFirstNames = [
  "Muhammad", "Ali", "Ahmed", "Hassan", "Hussain", "Fatima", "Aisha", "Zainab", "Hamza", "Omar",
  "Usman", "Ibrahim", "Yusuf", "Bilal", "Tariq", "Imran", "Kamran", "Asad", "Shahid", "Naveed",
  "Sana", "Ayesha", "Maria", "Hina", "Nida", "Sara", "Rabia", "Khadija", "Maryam", "Hafsa",
  "Adnan", "Faisal", "Khalid", "Rashid", "Saeed", "Wasim", "Zahid", "Arif", "Salman", "Farhan",
  "Noor", "Amna", "Bushra", "Saba", "Sidra", "Uzma", "Wajiha", "Zara", "Aliya", "Mehwish",
  "Rana", "Chaudhry", "Shoaib", "Irfan", "Naeem", "Ghulam", "Abdul", "Malik", "Raja", "Syed"
];

const pakistaniLastNames = [
  "Khan", "Ahmed", "Ali", "Shah", "Malik", "Hussain", "Iqbal", "Akbar", "Hassan", "Abbas",
  "Raza", "Butt", "Chaudhry", "Sheikh", "Siddiqui", "Qureshi", "Rasheed", "Mahmood", "Aziz", "Haider",
  "Nawaz", "Bhatti", "Javed", "Akhtar", "Mirza", "Rizvi", "Baig", "Gilani", "Kazmi", "Naqvi",
  "Rehman", "Ansari", "Farooqi", "Hashmi", "Niazi", "Afridi", "Yousuf", "Cheema", "Warraich", "Gujjar"
];

const pakistaniCities = [
  "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta",
  "Sialkot", "Gujranwala", "Hyderabad", "Sukkur", "Larkana", "Mardan", "Abbottabad", "Sargodha",
  "Bahawalpur", "Sahiwal", "Jhang", "Rahim Yar Khan", "Dera Ghazi Khan", "Mirpur", "Muzaffarabad"
];

const provinces = ["Punjab", "Sindh", "Khyber Pakhtunkhwa", "Balochistan", "Islamabad Capital Territory"];

const vehicleMakes = [
  { make: "Toyota", models: ["Corolla", "Land Cruiser", "Prado", "Fortuner", "Camry"], luxury: [false, true, true, true, true] },
  { make: "Honda", models: ["Civic", "City", "BRV", "Accord"], luxury: [false, false, false, true] },
  { make: "Suzuki", models: ["Alto", "Cultus", "Swift", "Vitara"], luxury: [false, false, false, false] },
  { make: "Mercedes", models: ["C-Class", "E-Class", "S-Class", "GLE"], luxury: [true, true, true, true] },
  { make: "BMW", models: ["3-Series", "5-Series", "7-Series", "X5"], luxury: [true, true, true, true] },
  { make: "Audi", models: ["A4", "A6", "Q5", "Q7"], luxury: [true, true, true, true] },
];

const occupations = [
  "Business Owner", "Doctor", "Engineer", "Lawyer", "Trader", "Contractor", "Real Estate Agent",
  "Importer/Exporter", "Politician", "Retired Government Official", "Agriculturalist", "Property Developer"
];

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateCNIC(): string {
  return `${randomInt(10000, 99999)}-${randomInt(1000000, 9999999)}-${randomInt(1, 9)}`;
}

function generatePhoneNumber(): string {
  return `+92-3${randomInt(0, 9)}-${randomInt(1000000, 9999999)}`;
}

function generateDate(startYear: number, endYear: number): string {
  const year = randomInt(startYear, endYear);
  const month = randomInt(1, 12);
  const day = randomInt(1, 28);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function calculateRiskScore(citizen: Partial<Citizen>, properties: Property[], vehicles: Vehicle[], utilities: UtilityBill[], taxReturns: TaxReturn[]): number {
  let score = 0;
  const totalAssetValue = properties.reduce((sum, p) => sum + p.estimatedValue, 0) + vehicles.reduce((sum, v) => sum + v.estimatedValue, 0);
  const luxuryVehicles = vehicles.filter(v => v.engineCapacity > 2000 || v.estimatedValue > 5000000);
  const highUtility = utilities.filter(u => u.monthlyAverage > 50000);
  const latestReturn = taxReturns.length > 0 ? taxReturns[taxReturns.length - 1] : null;
  const declaredIncome = latestReturn ? latestReturn.declaredIncome : 0;

  if (!citizen.isFiler) score += 30;
  if (declaredIncome > 0) {
    const ratio = totalAssetValue / declaredIncome;
    if (ratio > 50) score += 40;
    else if (ratio > 20) score += 30;
    else if (ratio > 10) score += 20;
  } else if (totalAssetValue > 1000000) score += 50;

  score += Math.min(30, luxuryVehicles.length * 15);
  score += Math.min(20, highUtility.length * 10);
  if (properties.length > 3) score += 20;
  else if (properties.length > 1) score += 10;

  return Math.min(100, score);
}

function getRiskLevel(score: number): "green" | "yellow" | "orange" | "red" {
  if (score >= 75) return "red";
  if (score >= 50) return "orange";
  if (score >= 25) return "yellow";
  return "green";
}

// Generate mock citizens
function generateCitizens(count: number): Citizen[] {
  const citizens: Citizen[] = [];
  for (let i = 0; i < count; i++) {
    const firstName = randomElement(pakistaniFirstNames);
    const lastName = randomElement(pakistaniLastNames);
    const city = randomElement(pakistaniCities);
    const province = randomElement(provinces);
    citizens.push({
      id: `CTZ-${String(i + 1).padStart(5, '0')}`,
      cnic: generateCNIC(),
      name: `${firstName} ${lastName}`,
      fatherName: `${randomElement(pakistaniFirstNames)} ${lastName}`,
      dateOfBirth: generateDate(1960, 2000),
      address: `House ${randomInt(1, 999)}, Street ${randomInt(1, 50)}, ${city}`,
      city,
      province,
      phone: [generatePhoneNumber(), Math.random() > 0.6 ? generatePhoneNumber() : ""].filter(Boolean),
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${randomInt(1,99)}@gmail.com`,
      riskScore: 0,
      riskLevel: "green",
      isFiler: Math.random() > 0.3,
      resolvedFromEntities: [],
      occupation: randomElement(occupations),
    });
  }
  return citizens;
}

function generateProperties(citizens: Citizen[]): Property[] {
  const properties: Property[] = [];
  let id = 1;
  citizens.forEach(citizen => {
    const propCount = Math.random() > 0.7 ? randomInt(1, 4) : Math.random() > 0.5 ? 1 : 0;
    for (let i = 0; i < propCount; i++) {
      const type = randomElement(["residential", "commercial", "land", "apartment"] as const);
      const area = randomInt(100, 2000);
      const pricePerYard = type === "commercial" ? randomInt(50000, 200000) : randomInt(10000, 100000);
      properties.push({
        id: `PROP-${String(id++).padStart(5, '0')}`,
        citizenId: citizen.id,
        type,
        address: `Plot ${randomInt(1, 999)}, ${randomElement(["DHA", "Gulberg", "Model Town", "Bahria Town", "F-7", "G-9"])}, ${citizen.city}`,
        city: citizen.city,
        area,
        estimatedValue: area * pricePerYard,
        registrationDate: generateDate(2000, 2024)
      });
    }
  });
  return properties;
}

function generateVehicles(citizens: Citizen[]): Vehicle[] {
  const vehicles: Vehicle[] = [];
  let id = 1;
  citizens.forEach(citizen => {
    const vehCount = Math.random() > 0.6 ? randomInt(1, 3) : Math.random() > 0.4 ? 1 : 0;
    for (let i = 0; i < vehCount; i++) {
      const makeData = randomElement(vehicleMakes);
      const modelIndex = randomInt(0, makeData.models.length - 1);
      const model = makeData.models[modelIndex];
      const year = randomInt(2010, 2024);
      const engineCapacity = makeData.luxury[modelIndex] ? randomInt(2000, 5000) : randomInt(800, 1800);
      vehicles.push({
        id: `VEH-${String(id++).padStart(5, '0')}`,
        citizenId: citizen.id,
        make: makeData.make,
        model,
        year,
        registrationNumber: `${randomElement(["LHE", "KHI", "ISB", "RWP", "FSD"])}-${randomInt(1000, 9999)}`,
        engineCapacity,
        estimatedValue: makeData.luxury[modelIndex] ? randomInt(5000000, 25000000) : randomInt(1000000, 4000000)
      });
    }
  });
  return vehicles;
}

function generateUtilityBills(citizens: Citizen[]): UtilityBill[] {
  const bills: UtilityBill[] = [];
  let id = 1;
  citizens.forEach(citizen => {
    const electricityAvg = randomInt(5000, 300000);
    bills.push({
      id: `UTIL-${String(id++).padStart(5, '0')}`,
      citizenId: citizen.id,
      type: "electricity",
      meterNumber: `ELC-${randomInt(100000, 999999)}`,
      monthlyAverage: electricityAvg,
      peakConsumption: Math.round(electricityAvg * 1.5),
      address: citizen.address
    });
    if (Math.random() > 0.3) {
      const gasAvg = randomInt(2000, 50000);
      bills.push({
        id: `UTIL-${String(id++).padStart(5, '0')}`,
        citizenId: citizen.id,
        type: "gas",
        meterNumber: `GAS-${randomInt(100000, 999999)}`,
        monthlyAverage: gasAvg,
        peakConsumption: Math.round(gasAvg * 1.3),
        address: citizen.address
      });
    }
  });
  return bills;
}

function generateTaxReturns(citizens: Citizen[]): TaxReturn[] {
  const returns: TaxReturn[] = [];
  let id = 1;
  citizens.forEach(citizen => {
    if (citizen.isFiler) {
      const yearsCount = randomInt(1, 5);
      for (let i = 0; i < yearsCount; i++) {
        const year = 2024 - i;
        const income = randomInt(300000, 5000000);
        returns.push({
          id: `TAX-${String(id++).padStart(5, '0')}`,
          citizenId: citizen.id,
          year,
          declaredIncome: income,
          taxPaid: Math.round(income * 0.15),
          filingDate: `${year}-09-${randomInt(10, 30)}`
        });
      }
    }
  });
  return returns;
}

function updateCitizenRiskScores(citizens: Citizen[], properties: Property[], vehicles: Vehicle[], utilities: UtilityBill[], taxReturns: TaxReturn[]): Citizen[] {
  return citizens.map(citizen => {
    const citizenProps = properties.filter(p => p.citizenId === citizen.id);
    const citizenVehs = vehicles.filter(v => v.citizenId === citizen.id);
    const citizenUtils = utilities.filter(u => u.citizenId === citizen.id);
    const citizenReturns = taxReturns.filter(t => t.citizenId === citizen.id);
    const score = calculateRiskScore(citizen, citizenProps, citizenVehs, citizenUtils, citizenReturns);
    return { ...citizen, riskScore: score, riskLevel: getRiskLevel(score) };
  });
}

// ---- Entity Resolution Fragmented Records ----
// These simulate real-world siloed data: same person appears differently in each database
export const fragmentedRecords: FragmentedRecord[] = [
  // Group 1: Shahid Malik (CTZ-00001) — Major Tax Evader
  { id: "FRAG-001", rawName: "Shahid Malik", rawCnic: "35202-1234567-3", source: "Excise", sourceId: "EXC-LHE-77777", address: "Plot 45, MM Alam Road, Lahore", resolvedToId: "CTZ-00001", confidence: 98 },
  { id: "FRAG-002", rawName: "Sh. Malik", rawCnic: "35202-12xxxxx-3", source: "WAPDA", sourceId: "WAPDA-999888", address: "45 MM Alam Rd, Lahore", phoneHint: "+92-321-xxx7890", resolvedToId: "CTZ-00001", confidence: 87 },
  { id: "FRAG-003", rawName: "Shaheed Malik", rawCnic: "35202-1234xxx-3", source: "Land_Registry", sourceId: "LR-LHE-00045", address: "Plot 45, MM Alam Road, Lahore", resolvedToId: "CTZ-00001", confidence: 82 },
  { id: "FRAG-004", rawName: "S Malik", rawCnic: "XXXXXX-XXXXXXX-X", source: "K_Electric", sourceId: "KE-00000", address: "MM Alam Road, Lahore", resolvedToId: "CTZ-00001", confidence: 71 },
  { id: "FRAG-005", rawName: "Shahid Ull Malik", rawCnic: "35202-1234567-3", source: "SECP", sourceId: "SECP-DIR-88821", address: "45 MM Alam Rd, Lahore", resolvedToId: "CTZ-00001", confidence: 90 },

  // Group 2: Muhammad Ali Khan
  { id: "FRAG-006", rawName: "Muhammad Ali Khan", rawCnic: "42101-9876543-2", source: "FBR", sourceId: "FBR-KHI-11122", address: "B-45, PECHS, Karachi", resolvedToId: "CTZ-00002", confidence: 99 },
  { id: "FRAG-007", rawName: "M. Ali Khan", rawCnic: "42101-9876543-2", source: "NADRA", sourceId: "NADRA-KHI-99900", address: "B-45, PECHS Block 6, Karachi", resolvedToId: "CTZ-00002", confidence: 94 },
  { id: "FRAG-008", rawName: "Mohd Ali Khan", rawCnic: "42101-987xxxx-2", source: "Excise", sourceId: "EXC-KHI-33210", address: "PECHS, Karachi", resolvedToId: "CTZ-00002", confidence: 79 },
  { id: "FRAG-009", rawName: "Muhammad A. Khan", rawCnic: "42101-XXXXXXX-2", source: "K_Electric", sourceId: "KE-44551", address: "PECHS Block 6 Khi", resolvedToId: "CTZ-00002", confidence: 73 },

  // Group 3: Fatima Siddiqui (under-reporter)
  { id: "FRAG-010", rawName: "Fatima Siddiqui", rawCnic: "61101-7654321-8", source: "FBR", sourceId: "FBR-ISB-55512", address: "House 7, F-7/3, Islamabad", resolvedToId: "CTZ-00003", confidence: 99 },
  { id: "FRAG-011", rawName: "Fatima Siddiqi", rawCnic: "61101-7654321-8", source: "Land_Registry", sourceId: "LR-ISB-00209", address: "House 7, F-7/3, Islamabad", resolvedToId: "CTZ-00003", confidence: 91 },
  { id: "FRAG-012", rawName: "F. Siddiqui", rawCnic: "61101-765xxxx-8", source: "WAPDA", sourceId: "WAPDA-ISB-3345", address: "F-7/3 Islamabad", resolvedToId: "CTZ-00003", confidence: 80 },

  // Group 4: Unresolved / ambiguous
  { id: "FRAG-013", rawName: "Ahmed Khan", rawCnic: "35201-XXXXXXX-X", source: "Excise", sourceId: "EXC-LHE-00001", address: "Gulberg III, Lahore", resolvedToId: undefined, confidence: 45 },
  { id: "FRAG-014", rawName: "A. Khan", rawCnic: "35201-XXXXXXX-X", source: "WAPDA", sourceId: "WAPDA-LHE-0001", address: "Gulberg Lahore", resolvedToId: undefined, confidence: 38 },
  { id: "FRAG-015", rawName: "Ahmad Khan", rawCnic: "XXXXX-XXXXXXX-X", source: "K_Electric", sourceId: "KE-NONE", address: "Gulberg, LHR", resolvedToId: undefined, confidence: 52 },
];

// ---- Company Nodes ----
export const companyNodes: CompanyNode[] = [
  {
    id: "COMP-001",
    name: "Malik Enterprises (Pvt) Ltd",
    registrationNo: "SECP-0088821",
    type: "pvt_limited",
    directorIds: ["CTZ-00001"],
    registeredAddress: "Plot 45, MM Alam Road, Lahore",
    city: "Lahore",
    annualRevenue: 120000000,
    taxFiled: false
  },
  {
    id: "COMP-002",
    name: "Al-Malik Builders",
    registrationNo: "SECP-0099134",
    type: "proprietorship",
    directorIds: ["CTZ-00001", "CTZ-00004"],
    registeredAddress: "Plot 45, MM Alam Road, Lahore",
    city: "Lahore",
    annualRevenue: 85000000,
    taxFiled: false
  },
  {
    id: "COMP-003",
    name: "Khan Import Export Co.",
    registrationNo: "SECP-0011289",
    type: "partnership",
    directorIds: ["CTZ-00002", "CTZ-00005"],
    registeredAddress: "B-45, PECHS, Karachi",
    city: "Karachi",
    annualRevenue: 200000000,
    taxFiled: true
  },
];

// ---- Demo Evader Full Scenario ----
function createDemoEvader(dataset: ReturnType<typeof generateCompleteDataset>) {
  const evaderId = "CTZ-00001";
  const evader = dataset.citizens.find(c => c.id === evaderId)!;

  evader.name = "Shahid Malik";
  evader.cnic = "35202-1234567-3";
  evader.isFiler = false;
  evader.city = "Lahore";
  evader.province = "Punjab";
  evader.address = "Plot 45, MM Alam Road, Gulberg III, Lahore";
  evader.phone = ["+92-321-7890123", "+92-300-4567890"];
  evader.email = "shahid.malik@malikentp.com";
  evader.occupation = "Business Owner";
  evader.businessName = "Malik Enterprises (Pvt) Ltd";
  evader.resolvedFromEntities = ["FRAG-001", "FRAG-002", "FRAG-003", "FRAG-004", "FRAG-005"];
  evader.familyIds = ["CTZ-00006", "CTZ-00007"];

  // Set up family members (brother and wife)
  const brotherId = "CTZ-00006";
  const wifeId = "CTZ-00007";
  const brother = dataset.citizens.find(c => c.id === brotherId);
  const wife = dataset.citizens.find(c => c.id === wifeId);
  if (brother) {
    brother.name = "Tahir Malik";
    brother.cnic = "35202-1234567-5";
    brother.city = "Lahore";
    brother.province = "Punjab";
    brother.isFiler = true;
    brother.familyIds = ["CTZ-00001"];
  }
  if (wife) {
    wife.name = "Sadia Shahid";
    wife.cnic = "35202-9876543-4";
    wife.city = "Lahore";
    wife.province = "Punjab";
    wife.isFiler = false;
    wife.familyIds = ["CTZ-00001"];
  }

  // Luxury vehicles
  const luxuryVehicles: Vehicle[] = [
    { id: "VEH-DEMO-001", citizenId: evaderId, make: "Toyota", model: "Land Cruiser", year: 2023, registrationNumber: "LHE-7777", engineCapacity: 4500, estimatedValue: 18000000 },
    { id: "VEH-DEMO-002", citizenId: evaderId, make: "Mercedes", model: "S-Class", year: 2022, registrationNumber: "LHE-8888", engineCapacity: 3000, estimatedValue: 25000000 },
    { id: "VEH-DEMO-003", citizenId: evaderId, make: "BMW", model: "7-Series", year: 2021, registrationNumber: "LHE-5555", engineCapacity: 3000, estimatedValue: 20000000 },
  ];

  // Commercial properties
  const properties: Property[] = [
    { id: "PROP-DEMO-001", citizenId: evaderId, type: "commercial", address: "Plot 45, MM Alam Road, Lahore", city: "Lahore", area: 1000, estimatedValue: 50000000, registrationDate: "2020-03-15" },
    { id: "PROP-DEMO-002", citizenId: evaderId, type: "residential", address: "House 12, DHA Phase 5, Lahore", city: "Lahore", area: 2000, estimatedValue: 80000000, registrationDate: "2018-07-20" },
    { id: "PROP-DEMO-003", citizenId: evaderId, type: "apartment", address: "Flat 301, Pearl Tower, Karachi", city: "Karachi", area: 500, estimatedValue: 30000000, registrationDate: "2022-01-10" },
  ];

  // High utility
  const utilities: UtilityBill[] = [
    { id: "UTIL-DEMO-001", citizenId: evaderId, type: "electricity", meterNumber: "ELC-999999", monthlyAverage: 350000, peakConsumption: 500000, address: evader.address },
    { id: "UTIL-DEMO-002", citizenId: evaderId, type: "gas", meterNumber: "GAS-888888", monthlyAverage: 45000, peakConsumption: 60000, address: evader.address },
  ];

  dataset.vehicles = dataset.vehicles.filter(v => v.citizenId !== evaderId).concat(luxuryVehicles);
  dataset.properties = dataset.properties.filter(p => p.citizenId !== evaderId).concat(properties);
  dataset.utilities = dataset.utilities.filter(u => u.citizenId !== evaderId).concat(utilities);
  dataset.taxReturns = dataset.taxReturns.filter(t => t.citizenId !== evaderId);

  const props = dataset.properties.filter(p => p.citizenId === evaderId);
  const vehs = dataset.vehicles.filter(v => v.citizenId === evaderId);
  const utils = dataset.utilities.filter(u => u.citizenId === evaderId);
  const returns = dataset.taxReturns.filter(t => t.citizenId === evaderId);
  evader.riskScore = calculateRiskScore(evader, props, vehs, utils, returns);
  evader.riskLevel = getRiskLevel(evader.riskScore);
}

// Setup CTZ-00002 and CTZ-00003 as notable suspects too
function createSecondarySuspects(dataset: ReturnType<typeof generateCompleteDataset>) {
  const c2 = dataset.citizens.find(c => c.id === "CTZ-00002");
  if (c2) {
    c2.name = "Muhammad Ali Khan";
    c2.cnic = "42101-9876543-2";
    c2.city = "Karachi";
    c2.province = "Sindh";
    c2.isFiler = false;
    c2.occupation = "Importer/Exporter";
    c2.resolvedFromEntities = ["FRAG-006", "FRAG-007", "FRAG-008", "FRAG-009"];

    dataset.vehicles = dataset.vehicles.filter(v => v.citizenId !== "CTZ-00002").concat([
      { id: "VEH-C2-001", citizenId: "CTZ-00002", make: "Toyota", model: "Prado", year: 2022, registrationNumber: "KHI-3322", engineCapacity: 3000, estimatedValue: 12000000 },
      { id: "VEH-C2-002", citizenId: "CTZ-00002", make: "Audi", model: "Q7", year: 2021, registrationNumber: "KHI-4455", engineCapacity: 3000, estimatedValue: 16000000 },
    ]);
    dataset.properties = dataset.properties.filter(p => p.citizenId !== "CTZ-00002").concat([
      { id: "PROP-C2-001", citizenId: "CTZ-00002", type: "commercial", address: "B-45, PECHS, Karachi", city: "Karachi", area: 800, estimatedValue: 40000000, registrationDate: "2019-05-12" },
    ]);
    dataset.utilities = dataset.utilities.filter(u => u.citizenId !== "CTZ-00002").concat([
      { id: "UTIL-C2-001", citizenId: "CTZ-00002", type: "electricity", meterNumber: "ELC-777666", monthlyAverage: 220000, peakConsumption: 310000, address: "B-45, PECHS, Karachi" },
    ]);
    dataset.taxReturns = dataset.taxReturns.filter(t => t.citizenId !== "CTZ-00002");
    const p2 = dataset.properties.filter(p => p.citizenId === "CTZ-00002");
    const v2 = dataset.vehicles.filter(v => v.citizenId === "CTZ-00002");
    const u2 = dataset.utilities.filter(u => u.citizenId === "CTZ-00002");
    c2.riskScore = calculateRiskScore(c2, p2, v2, u2, []);
    c2.riskLevel = getRiskLevel(c2.riskScore);
  }

  const c3 = dataset.citizens.find(c => c.id === "CTZ-00003");
  if (c3) {
    c3.name = "Fatima Siddiqui";
    c3.cnic = "61101-7654321-8";
    c3.city = "Islamabad";
    c3.province = "Islamabad Capital Territory";
    c3.isFiler = true;
    c3.occupation = "Doctor";
    c3.resolvedFromEntities = ["FRAG-010", "FRAG-011", "FRAG-012"];

    dataset.vehicles = dataset.vehicles.filter(v => v.citizenId !== "CTZ-00003").concat([
      { id: "VEH-C3-001", citizenId: "CTZ-00003", make: "Mercedes", model: "C-Class", year: 2023, registrationNumber: "ISB-1122", engineCapacity: 2000, estimatedValue: 9000000 },
    ]);
    dataset.properties = dataset.properties.filter(p => p.citizenId !== "CTZ-00003").concat([
      { id: "PROP-C3-001", citizenId: "CTZ-00003", type: "residential", address: "House 7, F-7/3, Islamabad", city: "Islamabad", area: 1200, estimatedValue: 60000000, registrationDate: "2017-11-01" },
      { id: "PROP-C3-002", citizenId: "CTZ-00003", type: "commercial", address: "Shop 3, F-6 Markaz, Islamabad", city: "Islamabad", area: 300, estimatedValue: 25000000, registrationDate: "2021-03-15" },
    ]);
    dataset.taxReturns = dataset.taxReturns.filter(t => t.citizenId !== "CTZ-00003").concat([
      { id: "TAX-C3-001", citizenId: "CTZ-00003", year: 2024, declaredIncome: 2400000, taxPaid: 360000, filingDate: "2024-09-15" },
      { id: "TAX-C3-002", citizenId: "CTZ-00003", year: 2023, declaredIncome: 2100000, taxPaid: 315000, filingDate: "2023-09-12" },
    ]);
    const u3 = dataset.utilities.filter(u => u.citizenId === "CTZ-00003");
    const p3 = dataset.properties.filter(p => p.citizenId === "CTZ-00003");
    const v3 = dataset.vehicles.filter(v => v.citizenId === "CTZ-00003");
    const r3 = dataset.taxReturns.filter(t => t.citizenId === "CTZ-00003");
    c3.riskScore = calculateRiskScore(c3, p3, v3, u3, r3);
    c3.riskLevel = getRiskLevel(c3.riskScore);
  }
}

// Generate complete dataset
function generateCompleteDataset() {
  let citizens = generateCitizens(5000);
  const properties = generateProperties(citizens);
  const vehicles = generateVehicles(citizens);
  const utilities = generateUtilityBills(citizens);
  const taxReturns = generateTaxReturns(citizens);
  citizens = updateCitizenRiskScores(citizens, properties, vehicles, utilities, taxReturns);
  return { citizens, properties, vehicles, utilities, taxReturns };
}

const fullDataset = generateCompleteDataset();
createDemoEvader(fullDataset);
createSecondarySuspects(fullDataset);

export const mockData = fullDataset;

// ---- Precomputed O(1) lookup indexes — use these instead of filter() ----
// Building indexes once at startup eliminates O(n²) render-time lookups.

function buildIndex<T extends { citizenId: string }>(arr: T[]): Map<string, T[]> {
  const m = new Map<string, T[]>();
  for (const item of arr) {
    const list = m.get(item.citizenId);
    if (list) list.push(item);
    else m.set(item.citizenId, [item]);
  }
  return m;
}

export const idx = {
  properties: buildIndex(fullDataset.properties),
  vehicles: buildIndex(fullDataset.vehicles),
  utilities: buildIndex(fullDataset.utilities),
  taxReturns: buildIndex(fullDataset.taxReturns),
  /** Returns citizen by id in O(1) */
  citizenById: new Map(fullDataset.citizens.map(c => [c.id, c])),
};

// Convenience accessors
export const getProps = (id: string) => idx.properties.get(id) ?? [];
export const getVehs = (id: string) => idx.vehicles.get(id) ?? [];
export const getUtils = (id: string) => idx.utilities.get(id) ?? [];
export const getTaxR = (id: string) => idx.taxReturns.get(id) ?? [];

// Precomputed leaderboard (sorted by risk score desc)
export const riskLeaderboard = [...fullDataset.citizens].sort((a, b) => b.riskScore - a.riskScore);

// Deviation score breakdown helper — used by multiple pages
export function getDeviationBreakdown(citizenId: string) {
  const citizen = idx.citizenById.get(citizenId);
  if (!citizen) return null;

  const properties = getProps(citizenId);
  const vehicles = getVehs(citizenId);
  const utilities = getUtils(citizenId);
  const taxReturns = getTaxR(citizenId);

  const totalAssetValue = properties.reduce((s, p) => s + p.estimatedValue, 0) + vehicles.reduce((s, v) => s + v.estimatedValue, 0);
  const avgDeclaredIncome = taxReturns.length > 0 ? taxReturns.reduce((s, t) => s + t.declaredIncome, 0) / taxReturns.length : 0;
  const luxVehicles = vehicles.filter(v => v.engineCapacity > 2000);
  const highValueProps = properties.filter(p => p.estimatedValue > 10000000);
  const highUtility = utilities.filter(u => u.monthlyAverage > 100000);

  const factors = [
    {
      factor: "Filing Compliance",
      score: citizen.isFiler ? 5 : 100,
      weight: 20,
      status: citizen.isFiler ? "pass" : "fail" as "pass" | "fail",
      explanation: citizen.isFiler
        ? `Registered filer — ${taxReturns.length} return(s) on record`
        : "Non-filer. Not registered on FBR's Active Taxpayers List (ATL).",
      icon: "FileText"
    },
    {
      factor: "Asset–Income Ratio",
      score: (() => {
        if (avgDeclaredIncome === 0 && totalAssetValue > 1000000) return 100;
        if (avgDeclaredIncome === 0) return 50;
        const ratio = totalAssetValue / avgDeclaredIncome;
        if (ratio > 50) return 100;
        if (ratio > 20) return 75;
        if (ratio > 10) return 50;
        return 15;
      })(),
      weight: 35,
      status: (avgDeclaredIncome === 0 ? totalAssetValue > 1000000 : totalAssetValue / Math.max(avgDeclaredIncome, 1) > 10) ? "fail" : "pass" as "pass" | "fail",
      explanation: avgDeclaredIncome === 0
        ? `No declared income. Total assets: PKR ${(totalAssetValue / 1000000).toFixed(1)}M`
        : `Assets PKR ${(totalAssetValue / 1000000).toFixed(1)}M vs avg declared income PKR ${(avgDeclaredIncome / 1000).toFixed(0)}K — ratio ${(totalAssetValue / avgDeclaredIncome).toFixed(1)}x`,
      icon: "TrendingUp"
    },
    {
      factor: "Luxury Asset Ownership",
      score: Math.min(100, luxVehicles.length * 35 + highValueProps.length * 25),
      weight: 25,
      status: (luxVehicles.length > 0 || highValueProps.length > 0) ? "fail" : "pass" as "pass" | "fail",
      explanation: `${luxVehicles.length} luxury vehicle(s) (>2000cc), ${highValueProps.length} high-value propert(y/ies) (>PKR 10M)`,
      icon: "Car"
    },
    {
      factor: "Utility Consumption",
      score: Math.min(100, highUtility.length * 60 + utilities.reduce((s, u) => s + (u.monthlyAverage > 50000 ? 20 : 0), 0)),
      weight: 20,
      status: highUtility.length > 0 ? "fail" : "pass" as "pass" | "fail",
      explanation: utilities.length > 0
        ? `Peak monthly consumption: PKR ${Math.max(...utilities.map(u => u.peakConsumption)).toLocaleString()}. High-use connections: ${highUtility.length}`
        : "No utility data found",
      icon: "Zap"
    },
  ];

  const overallScore = Math.min(100, factors.reduce((s, f) => s + (f.score * f.weight / 100), 0));

  const auditSteps = [
    {
      step: 1,
      title: "Identity Verification",
      detail: `Entity resolved from ${citizen.resolvedFromEntities.length || 1} fragmented source record(s) using CNIC + address fuzzy match. Confidence: ${citizen.resolvedFromEntities.length > 2 ? "High (92%)" : "Moderate (78%)"}.`,
      severity: "info" as const,
      source: "NADRA + FBR Cross-Reference"
    },
    {
      step: 2,
      title: "Tax Filing Status Check",
      detail: citizen.isFiler
        ? `Citizen is a registered FBR filer. ${taxReturns.length} return(s) found. Latest declared income: PKR ${taxReturns[0]?.declaredIncome?.toLocaleString() ?? "N/A"}.`
        : "CRITICAL: Citizen is NOT on FBR's Active Taxpayers List (ATL). Zero tax returns found across all years queried (2019–2024).",
      severity: citizen.isFiler ? "low" : "critical" as const,
      source: "FBR IRIS System"
    },
    {
      step: 3,
      title: "Vehicle Registration Cross-Check",
      detail: `Excise Department records show ${vehicles.length} registered vehicle(s). Luxury vehicles (>2000cc): ${luxVehicles.length}. Total estimated vehicle value: PKR ${(vehicles.reduce((s, v) => s + v.estimatedValue, 0) / 1000000).toFixed(1)}M.`,
      severity: luxVehicles.length > 0 ? "high" : "low" as const,
      source: "Provincial Excise & Taxation"
    },
    {
      step: 4,
      title: "Property Records Analysis",
      detail: `Land Registry shows ${properties.length} registered propert(y/ies). Combined estimated market value: PKR ${(properties.reduce((s, p) => s + p.estimatedValue, 0) / 1000000).toFixed(1)}M. High-value (>PKR 10M): ${highValueProps.length}.`,
      severity: highValueProps.length > 0 ? "high" : "low" as const,
      source: "Land Revenue Department"
    },
    {
      step: 5,
      title: "Utility Consumption Pattern",
      detail: `WAPDA/K-Electric records show ${utilities.length} active connection(s). ${highUtility.length > 0 ? `Average monthly electricity: PKR ${Math.max(...utilities.filter(u => u.type === "electricity").map(u => u.monthlyAverage)).toLocaleString()} — inconsistent with declared income.` : "Utility consumption appears consistent with declared income."}`,
      severity: highUtility.length > 0 ? "medium" : "low" as const,
      source: "WAPDA / K-Electric / SSGC"
    },
    {
      step: 6,
      title: "GNN Anomaly Score Computation",
      detail: `Graph Neural Network analysed ${vehicles.length + properties.length + utilities.length} connected nodes across 3 data sources. Deviation score computed: ${overallScore.toFixed(0)}/100. ${overallScore >= 75 ? "FLAGGED for mandatory audit." : overallScore >= 50 ? "Flagged for review." : "Within acceptable range."}`,
      severity: overallScore >= 75 ? "critical" : overallScore >= 50 ? "high" : "low" as const,
      source: "FBR AI Engine v2"
    },
  ];

  return { citizen, properties, vehicles, utilities, taxReturns, totalAssetValue, avgDeclaredIncome, factors, overallScore, auditSteps };
}

// ---- Precomputed aggregates for dashboard pages (avoids O(n²) at render) ----

function buildCityStats() {
  const map: Record<string, { total: number; highRisk: number; nonFilers: number; totalAssets: number }> = {};
  for (const c of fullDataset.citizens) {
    if (!map[c.city]) map[c.city] = { total: 0, highRisk: 0, nonFilers: 0, totalAssets: 0 };
    const s = map[c.city];
    s.total++;
    if (c.riskLevel === "red" || c.riskLevel === "orange") s.highRisk++;
    if (!c.isFiler) s.nonFilers++;
    const ps = getProps(c.id); const vs = getVehs(c.id);
    s.totalAssets += ps.reduce((a, p) => a + p.estimatedValue, 0) + vs.reduce((a, v) => a + v.estimatedValue, 0);
  }
  return Object.entries(map).map(([city, d]) => ({
    city, ...d,
    riskScore: d.total > 0 ? (d.highRisk / d.total) * 100 : 0,
  })).sort((a, b) => b.riskScore - a.riskScore);
}

export const precomputed = {
  cityStats: buildCityStats(),
  totalAssets: fullDataset.citizens.reduce((sum, c) => {
    return sum + getProps(c.id).reduce((a, p) => a + p.estimatedValue, 0) + getVehs(c.id).reduce((a, v) => a + v.estimatedValue, 0);
  }, 0),
  highRiskCitizens: fullDataset.citizens.filter(c => c.riskLevel === "red" || c.riskLevel === "orange"),
  nonFilers: fullDataset.citizens.filter(c => !c.isFiler),
  estimatedLeakage: (() => {
    let total = 0;
    for (const c of fullDataset.citizens) {
      if (c.riskLevel !== "red" && c.riskLevel !== "orange") continue;
      const assets = getProps(c.id).reduce((a, p) => a + p.estimatedValue, 0) + getVehs(c.id).reduce((a, v) => a + v.estimatedValue, 0);
      total += assets * 0.02;
    }
    return total;
  })(),
  // Top asset-income gaps (precomputed)
  gapAnalysis: (() => {
    return fullDataset.citizens
      .filter(c => c.riskLevel === "red" || c.riskLevel === "orange")
      .map(c => {
        const assets = getProps(c.id).reduce((a, p) => a + p.estimatedValue, 0) + getVehs(c.id).reduce((a, v) => a + v.estimatedValue, 0);
        const returns = getTaxR(c.id);
        const income = returns.length > 0 ? returns.reduce((s, t) => s + t.declaredIncome, 0) / returns.length : 0;
        return { name: c.name.split(" ").slice(0, 2).join(" "), id: c.id, assets: assets / 1e6, income: income / 1e6, gap: (assets - income) / 1e6 };
      })
      .sort((a, b) => b.gap - a.gap)
      .slice(0, 10);
  })(),
  // Most connected citizens
  connected: (() => {
    return fullDataset.citizens.map(c => ({
      id: c.id, name: c.name, riskScore: c.riskScore, riskLevel: c.riskLevel,
      connections: getProps(c.id).length + getVehs(c.id).length + getUtils(c.id).length + getTaxR(c.id).length,
    })).sort((a, b) => b.connections - a.connections).slice(0, 10);
  })(),
};

// Precision / Recall stats for Entity Resolution page
export const entityResolutionStats = {
  totalRawRecords: 18543,
  totalResolvedEntities: 14821,
  truePositives: 14621,
  falsePositives: 200,
  falseNegatives: 312,
  precision: 98.65,
  recall: 97.91,
  f1Score: 98.28,
  avgConfidence: 86.4,
  manualReviewQueue: 177,
  sourceBreakdown: [
    { source: "FBR IRIS", records: 4820, resolved: 4820, color: "#3b82f6" },
    { source: "NADRA", records: 5000, resolved: 4992, color: "#8b5cf6" },
    { source: "Excise (Provincial)", records: 3200, resolved: 2881, color: "#06b6d4" },
    { source: "Land Registry", records: 2100, resolved: 1840, color: "#f59e0b" },
    { source: "WAPDA/K-Electric", records: 3423, resolved: 3288, color: "#10b981" },
  ]
};
