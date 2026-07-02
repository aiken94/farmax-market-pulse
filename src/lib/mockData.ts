import { format, subMonths, startOfMonth } from 'date-fns';

export interface Member {
  id: string;
  fullName: string;
  phone: string;
  bvn: string;
  nin: string;
  idUrl: string;
  state: string;
  lga: string;
  secretariatAddress: string;
  primaryCrop: string;
  commonBond: string;
  status: 'pending' | 'approved' | 'rejected';
  registrationDate: string;
  role: 'farmer' | 'admin' | 'superadmin';
}

export interface MarketPrice {
  id: string;
  crop: string;
  price: number;
  location: string;
  date: string;
}

export interface HarvestListing {
  id: string;
  farmerId: string;
  crop: string;
  volume: number; // in kg or tons
  minPrice: number;
  location: string;
  status: 'available' | 'sold';
  createdAt: string;
}

export interface OfftakerOffer {
  id: string;
  listingId: string;
  buyerName: string;
  offeredPrice: number;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export interface Loan {
  id: string;
  farmerId: string;
  amount: number;
  interestRate: number;
  repaymentSchedule: 'monthly' | 'quarterly' | 'annually';
  status: 'pending' | 'active' | 'repaid' | 'rejected';
  startDate?: string;
}

export interface IncidentReport {
  id: string;
  farmerId: string;
  type: 'herder-conflict' | 'pest-outbreak' | 'weather-damage';
  description: string;
  location: { lat: number; lng: number; address: string };
  severity: 1 | 2 | 3 | 4 | 5;
  status: 'reported' | 'investigating' | 'resolved';
  createdAt: string;
}

export interface ChemicalLog {
  id: string;
  farmerId: string;
  crop: string;
  chemicalName: string;
  type: 'herbicide' | 'pesticide' | 'fertilizer';
  effectiveness: 1 | 2 | 3 | 4 | 5;
  notes: string;
  createdAt: string;
}

// Seed Data
export const states = ['Kano', 'Kaduna', 'Kebbi', 'Jigawa', 'Benue', 'Taraba', 'Niger'];
export const crops = ['Rice', 'Maize', 'Cassava', 'Yam', 'Tomatoes', 'Soybeans'];

export const INITIAL_MEMBERS: Member[] = [
  {
    id: 'm1',
    fullName: 'Musa Ibrahim',
    phone: '08012345678',
    bvn: '22233344455',
    nin: '11122233344',
    idUrl: '',
    state: 'Kano',
    lga: 'Kura',
    secretariatAddress: 'Kura Local Secretariat, Kano',
    primaryCrop: 'Rice',
    commonBond: 'Kura Rice Farmers Union',
    status: 'approved',
    registrationDate: '2024-01-15',
    role: 'farmer',
  },
  {
    id: 'm2',
    fullName: 'Aisha Yusuf',
    phone: '08098765432',
    bvn: '55544433322',
    nin: '44433322211',
    idUrl: '',
    state: 'Kebbi',
    lga: 'Argungu',
    secretariatAddress: 'Argungu LGA Office, Kebbi',
    primaryCrop: 'Rice',
    commonBond: 'Argungu Fishing & Farming Coop',
    status: 'approved',
    registrationDate: '2024-02-10',
    role: 'farmer',
  },
  // Adding more foundation members (total 15 for CAC compliance simulation)
  ...Array.from({ length: 13 }).map((_, i) => ({
    id: `m${i + 3}`,
    fullName: `Foundation Member ${i + 1}`,
    phone: `070${Math.floor(10000000 + Math.random() * 90000000)}`,
    bvn: `BN${Math.floor(10000000000 + Math.random() * 90000000000)}`,
    nin: `NI${Math.floor(10000000000 + Math.random() * 90000000000)}`,
    idUrl: '',
    state: states[i % states.length],
    lga: 'Local Area',
    secretariatAddress: 'Main Secretariat',
    primaryCrop: crops[i % crops.length],
    commonBond: 'United Farmers Cooperative',
    status: 'approved' as const,
    registrationDate: '2024-03-01',
    role: 'farmer' as const,
  }))
];

// Price Crash Data: 2025 Rice Crash (₦240,000 → ₦80,000 per ton/bag)
// Generating historical data for the last 12 months
export const GENERATE_PRICE_HISTORY = (crop: string) => {
  const history = [];
  const baseDate = new Date();
  
  for (let i = 12; i >= 0; i--) {
    const date = subMonths(baseDate, i);
    const monthYear = format(date, 'MMM yyyy');
    let price = 150000;

    if (crop === 'Rice') {
      // Simulate the 2025 crash
      if (i === 6) price = 240000; // Peak before crash
      else if (i === 3) price = 80000; // Post crash
      else if (i < 3) price = 95000 + (Math.random() * 10000); // Gradual recovery
      else price = 180000 + (Math.random() * 20000);
    } else {
      price = 100000 + (Math.random() * 50000);
    }

    history.push({
      date: monthYear,
      price: Math.round(price),
    });
  }
  return history;
};

export const INITIAL_PRICES: MarketPrice[] = [
  { id: 'p1', crop: 'Rice', price: 95000, location: 'Kano (Kura)', date: new Date().toISOString() },
  { id: 'p2', crop: 'Cassava', price: 45000, location: 'Benue (Gboko)', date: new Date().toISOString() },
  { id: 'p3', crop: 'Maize', price: 65000, location: 'Kaduna (Zaria)', date: new Date().toISOString() },
];

export const INITIAL_HARVESTS: HarvestListing[] = [
  {
    id: 'h1',
    farmerId: 'm1',
    crop: 'Rice',
    volume: 50,
    minPrice: 90000,
    location: 'Kura, Kano',
    status: 'available',
    createdAt: new Date().toISOString(),
  }
];

export const INITIAL_OFFERS: OfftakerOffer[] = [
  {
    id: 'o1',
    listingId: 'h1',
    buyerName: 'Olam Agri',
    offeredPrice: 92000,
    status: 'pending',
    createdAt: new Date().toISOString(),
  }
];

export const INITIAL_LOANS: Loan[] = [
  {
    id: 'l1',
    farmerId: 'm1',
    amount: 500000,
    interestRate: 5,
    repaymentSchedule: 'quarterly',
    status: 'active',
    startDate: '2024-05-01',
  }
];

// Persistence Wrapper
export const db = {
  get: <T>(key: string, defaultValue: T): T => {
    const saved = localStorage.getItem(`farmax_${key}`);
    return saved ? JSON.parse(saved) : defaultValue;
  },
  set: <T>(key: string, value: T): void => {
    localStorage.setItem(`farmax_${key}`, JSON.stringify(value));
  },
  reset: () => {
    localStorage.clear();
    window.location.reload();
  }
};
