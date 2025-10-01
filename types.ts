export interface ClinicInputs {
  // Direct Costs
  directMaterialCost: number;
  operatorWagePerHour: number;
  serviceDurationMinutes: number;

  // Indirect Costs (Monthly)
  indirectMaterials: number;
  indirectWages: number;
  rent: number;
  depreciation: number;
  marketing: number;
  administrative: number;
  loanPayments: number;
  otherIndirect: number;

  // Operational Parameters
  workingHoursPerMonth: number;
  actualUtilizedHoursPerMonth: number;
  
  // Financial Goals
  avgRevenuePerPatient: number;
  desiredProfitMultiplier: number;
  annualInflationRate: number;
}

export interface ClinicOutputs {
  // Costs per Service
  variableCostPerService: number;
  fullCostPerService: number;
  costWithInflationPerService: number;
  fullCostAtIdealCapacity: number;
  
  // Monthly Costs
  totalIndirectCostPerMonth: number;
  costOfUnutilizedCapacity: number;

  // Breakeven Analysis
  breakevenPatientsPerMonth: number;
  breakevenRevenuePerMonth: number;

  // Pricing
  suggestedPrice: number;
  
  // Operational Metrics
  utilizationRate: number;
  clinicOperationalCostPerHour: number;

  // Performance Metrics
  revenueLostFromUnutilizedCapacity: number;
  netProfitPerMonth: number;
  netProfitMargin: number;

  // Chart Data
  serviceCostBreakdown: { name: string; value: number }[];
  revenueAllocationBreakdown: { name: string; value: number }[];
}
