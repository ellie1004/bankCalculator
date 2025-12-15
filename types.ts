export type Mode = 'outpatient' | 'inpatient';
export type Generation = '1' | '2' | '3' | '4';
export type CoverageRatio = '0.9' | '0.8';
export type HospitalType = '10000' | '15000' | '20000';

export interface CalculatorState {
  mode: Mode;
  generation: Generation;
  coverageRatio: CoverageRatio;
  hospitalType: HospitalType;
  
  // Medical Expenses
  medSalary: number;
  medNonSalary: number;
  
  // Pharmacy Expenses
  pharmTotal: number;
  isPharmDetail: boolean;
  pharmSalary: number;
  pharmNonSalary: number;
  
  // Special Expenses (Gen 3/4)
  specDosu: number;
  specJusa: number;
  specMri: number;
}

export interface CalculationResultItem {
  type: 'base' | 'pharm' | 'merged' | 'special';
  title: string;
  totalAmount: number;
  deductible: number;
  payout: number;
  note?: string;
}

export interface CalculationResult {
  items: CalculationResultItem[];
  totalPayout: number;
}