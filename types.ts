export interface ReportData {
  id: string;
  
  // Header
  companyName: string;
  date: string;
  technician: string;
  client: string;
  ticketNumber: string;

  // Motor Data
  manufacturer: string;
  model: string;
  serialNumber: string;
  sizeHpKw: string;
  connection: string;
  serviceFactor: string;
  voltage: string;
  amps: string;
  phase: string;
  cycleHz: string;
  poles: string;
  rpm: string;

  // Visual Inspection
  casing: 'Used' | 'New' | 'Damaged' | '';
  shaft: 'Used' | 'New' | 'Damaged' | '';
  connections: 'Pass' | 'Fail' | '';
  
  // Megger Checks (>1000Mohms etc)
  meggerT1GND: string;
  meggerT2GND: string;
  meggerT3GND: string;
  meggerT4GND: string;
  meggerT5GND: string;
  meggerT6GND: string;
  meggerT7GND: string;
  meggerT8GND: string;
  meggerT9GND: string;

  // Winding Resistance (Simplified)
  resA1A2: string;
  resB1B2: string;
  resC1C2: string;

  // Images & Signature
  nameplateImage: string | null;
  signatureText: string;
  trendImages: string[];
  additionalImages: string[];
}

export const createNewReport = (): ReportData => ({
  id: crypto.randomUUID(),
  companyName: '',
  date: new Date().toISOString().split('T')[0],
  technician: '',
  client: '',
  ticketNumber: '',
  manufacturer: '',
  model: '',
  serialNumber: '',
  sizeHpKw: '',
  connection: '',
  serviceFactor: '',
  voltage: '',
  amps: '',
  phase: '',
  cycleHz: '',
  poles: '',
  rpm: '',
  casing: 'Used',
  shaft: 'Used',
  connections: 'Pass',
  meggerT1GND: '',
  meggerT2GND: '',
  meggerT3GND: '',
  meggerT4GND: '',
  meggerT5GND: '',
  meggerT6GND: '',
  meggerT7GND: '',
  meggerT8GND: '',
  meggerT9GND: '',
  resA1A2: '',
  resB1B2: '',
  resC1C2: '',
  nameplateImage: null,
  signatureText: '',
  trendImages: [],
  additionalImages: []
});

export const INITIAL_DATA: ReportData = createNewReport();