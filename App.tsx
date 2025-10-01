import React, { useState, useCallback } from 'react';
import type { ClinicInputs, ClinicOutputs } from './types';
import CalculatorInput from './components/CalculatorInput';
import OutputDisplay from './components/OutputDisplay';
import BreakdownPieChart from './components/BreakdownPieChart';

const initialInputs: ClinicInputs = {
  directMaterialCost: 50,
  operatorWagePerHour: 100,
  serviceDurationMinutes: 60,
  indirectMaterials: 2000,
  indirectWages: 8000,
  rent: 5000,
  depreciation: 1000,
  marketing: 1500,
  administrative: 2500,
  loanPayments: 1000,
  otherIndirect: 500,
  workingHoursPerMonth: 160,
  actualUtilizedHoursPerMonth: 128, // 80% of 160 hours
  avgRevenuePerPatient: 350,
  desiredProfitMultiplier: 2,
  annualInflationRate: 3,
};


const App: React.FC = () => {
  const [inputs, setInputs] = useState<ClinicInputs>(initialInputs);
  const [outputs, setOutputs] = useState<ClinicOutputs | null>(null);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInputs(prev => ({
      ...prev,
      [name]: value === '' ? 0 : parseFloat(value)
    }));
  }, []);

  const handleCalculate = useCallback(() => {
    const {
      directMaterialCost, operatorWagePerHour, serviceDurationMinutes,
      indirectMaterials, indirectWages, rent, depreciation, marketing, administrative, loanPayments, otherIndirect,
      workingHoursPerMonth, actualUtilizedHoursPerMonth, avgRevenuePerPatient,
      desiredProfitMultiplier, annualInflationRate
    } = inputs;

    // Direct & Variable Costs
    const serviceDurationHours = serviceDurationMinutes / 60;
    const directLaborCostPerService = operatorWagePerHour * serviceDurationHours;
    const variableCostPerService = directMaterialCost + directLaborCostPerService;

    // Indirect Costs
    const totalIndirectCostPerMonth = indirectMaterials + indirectWages + rent + depreciation + marketing + administrative + loanPayments + otherIndirect;
    
    // Capacity & Services
    const utilizationRate = workingHoursPerMonth > 0 ? (actualUtilizedHoursPerMonth / workingHoursPerMonth) * 100 : 0;
    const totalServicesPerMonth = serviceDurationHours > 0 ? actualUtilizedHoursPerMonth / serviceDurationHours : 0;

    // Full Cost (Absorption Costing)
    const indirectCostPerService = totalServicesPerMonth > 0 ? totalIndirectCostPerMonth / totalServicesPerMonth : 0;
    const fullCostPerService = variableCostPerService + indirectCostPerService;
    
    // Cost at Ideal Capacity (Utilized Capacity Theory)
    const totalPotentialServices = serviceDurationHours > 0 ? workingHoursPerMonth / serviceDurationHours : 0;
    const indirectCostAtIdeal = totalPotentialServices > 0 ? totalIndirectCostPerMonth / totalPotentialServices : 0;
    const fullCostAtIdealCapacity = variableCostPerService + indirectCostAtIdeal;

    // Unutilized Capacity & Lost Revenue
    const costOfUnutilizedCapacity = totalIndirectCostPerMonth * (1 - (utilizationRate / 100));
    const unutilizedHours = workingHoursPerMonth - actualUtilizedHoursPerMonth;
    const servicesLost = serviceDurationHours > 0 ? unutilizedHours / serviceDurationHours : 0;
    const revenueLostFromUnutilizedCapacity = servicesLost * avgRevenuePerPatient;

    // Breakeven Analysis
    const contributionMarginPerService = avgRevenuePerPatient - variableCostPerService;
    const breakevenPatientsPerMonth = contributionMarginPerService > 0 ? totalIndirectCostPerMonth / contributionMarginPerService : Infinity;
    const breakevenRevenuePerMonth = breakevenPatientsPerMonth * avgRevenuePerPatient;

    // Pricing & Inflation
    const suggestedPrice = fullCostPerService * desiredProfitMultiplier;
    const costWithInflationPerService = fullCostPerService * (1 + (annualInflationRate / 100));

    // Performance Metrics
    const totalRevenuePerMonth = totalServicesPerMonth * avgRevenuePerPatient;
    const totalVariableCostPerMonth = variableCostPerService * totalServicesPerMonth;
    const totalCostPerMonth = totalVariableCostPerMonth + totalIndirectCostPerMonth;
    const netProfitPerMonth = totalRevenuePerMonth - totalCostPerMonth;
    const netProfitMargin = totalRevenuePerMonth > 0 ? (netProfitPerMonth / totalRevenuePerMonth) * 100 : 0;
    const clinicOperationalCostPerHour = workingHoursPerMonth > 0 ? totalIndirectCostPerMonth / workingHoursPerMonth : 0;

    // Chart Data
    const serviceCostBreakdown = [
      { name: 'Direct Materials', value: directMaterialCost },
      { name: 'Direct Labor', value: directLaborCostPerService },
      { name: 'Allocated Indirect', value: indirectCostPerService },
    ];
    
    const revenueAllocationBreakdown = [
      { name: 'Total Variable Costs', value: totalVariableCostPerMonth },
      { name: 'Total Fixed Costs', value: totalIndirectCostPerMonth },
      { name: 'Net Profit', value: netProfitPerMonth > 0 ? netProfitPerMonth : 0 },
    ].filter(item => item.value >= 0);
    
    setOutputs({
      variableCostPerService,
      fullCostPerService,
      costWithInflationPerService,
      totalIndirectCostPerMonth,
      costOfUnutilizedCapacity,
      breakevenPatientsPerMonth,
      breakevenRevenuePerMonth,
      suggestedPrice,
      utilizationRate,
      fullCostAtIdealCapacity,
      revenueLostFromUnutilizedCapacity,
      netProfitPerMonth,
      netProfitMargin,
      clinicOperationalCostPerHour,
      serviceCostBreakdown,
      revenueAllocationBreakdown,
    });
  }, [inputs]);

  const handleReset = useCallback(() => {
    setInputs(initialInputs);
    setOutputs(null);
  }, []);


  const formatCurrency = (value: number) => {
    if (!isFinite(value)) return "N/A";
    return `$${value.toFixed(2)}`;
  };
    
  const formatNumber = (value: number) => {
    if (!isFinite(value)) return "N/A";
    return value.toFixed(2);
  };


  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-6 py-4 text-center">
          <h1 className="text-3xl font-bold text-teal-600">Dental Clinic Cost Calculator</h1>
          <p className="text-sm text-slate-500 mt-1">Created by: Dr. Mohamed Radwan</p>
        </div>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {/* INPUTS SECTION */}
        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-slate-700 mb-4 border-b pb-2">Clinic Inputs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-4 text-teal-700">Direct Costs & Service</h3>
              <CalculatorInput label="Direct Materials per Service" id="directMaterialCost" value={inputs.directMaterialCost} onChange={handleInputChange} unit="$" tooltip="Cost of materials directly used for one service (e.g., composites, crowns, disposables)." />
              <CalculatorInput label="Operator Wage per Hour" id="operatorWagePerHour" value={inputs.operatorWagePerHour} onChange={handleInputChange} unit="$" tooltip="Hourly wage of the dentist or hygienist performing the service." />
              <CalculatorInput label="Service Duration" id="serviceDurationMinutes" value={inputs.serviceDurationMinutes} onChange={handleInputChange} unit="min" step={1} tooltip="Average time in minutes to complete one service."/>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-4 text-teal-700">Monthly Indirect Costs</h3>
              <CalculatorInput label="Indirect Materials" id="indirectMaterials" value={inputs.indirectMaterials} onChange={handleInputChange} unit="$" tooltip="Monthly cost of materials not tied to a single service (e.g., office supplies)." />
              <CalculatorInput label="Indirect Wages" id="indirectWages" value={inputs.indirectWages} onChange={handleInputChange} unit="$" tooltip="Monthly salaries for staff like receptionists, assistants, etc." />
              <CalculatorInput label="Rent" id="rent" value={inputs.rent} onChange={handleInputChange} unit="$" tooltip="Monthly rent for the clinic space." />
              <CalculatorInput label="Depreciation" id="depreciation" value={inputs.depreciation} onChange={handleInputChange} unit="$" tooltip="Monthly depreciation cost of equipment and assets." />
              <CalculatorInput label="Marketing" id="marketing" value={inputs.marketing} onChange={handleInputChange} unit="$" tooltip="Total monthly marketing and advertising expenses." />
              <CalculatorInput label="Administrative" id="administrative" value={inputs.administrative} onChange={handleInputChange} unit="$" tooltip="Monthly admin costs (e.g., software, accounting, utilities)." />
              <CalculatorInput label="Loan Payments" id="loanPayments" value={inputs.loanPayments} onChange={handleInputChange} unit="$" tooltip="Monthly payments for any business loans." />
              <CalculatorInput label="Other Indirect" id="otherIndirect" value={inputs.otherIndirect} onChange={handleInputChange} unit="$" tooltip="Any other monthly expenses not covered above." />
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-4 text-teal-700">Operational & Financial Goals</h3>
              <CalculatorInput label="Total Working Hours per Month" id="workingHoursPerMonth" value={inputs.workingHoursPerMonth} onChange={handleInputChange} unit="hrs" step={1} tooltip="Total available clinical hours in a month."/>
              <CalculatorInput label="Actual Utilized Hours per Month" id="actualUtilizedHoursPerMonth" value={inputs.actualUtilizedHoursPerMonth} onChange={handleInputChange} unit="hrs" step={1} tooltip="The total number of hours in a month that are actively spent on revenue-generating services."/>
              <CalculatorInput label="Avg. Revenue per Patient" id="avgRevenuePerPatient" value={inputs.avgRevenuePerPatient} onChange={handleInputChange} unit="$" tooltip="The average amount you charge per service/patient." />
              <CalculatorInput label="Desired Profit Multiplier" id="desiredProfitMultiplier" value={inputs.desiredProfitMultiplier} onChange={handleInputChange} unit="x" tooltip="How many times the full cost you want to charge (e.g., 2x for 100% profit margin)." />
              <CalculatorInput label="Annual Inflation Rate" id="annualInflationRate" value={inputs.annualInflationRate} onChange={handleInputChange} unit="%" tooltip="Expected annual inflation. This is used to calculate the 'Projected Cost (Next Year)' in the analysis section." />
            </div>
          </div>
          <div className="mt-6 flex justify-center gap-4">
            <button onClick={handleCalculate} className="px-8 py-3 bg-teal-600 text-white font-semibold rounded-lg shadow-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-opacity-75 transition duration-150 ease-in-out">
              Calculate
            </button>
            <button onClick={handleReset} className="px-8 py-3 bg-slate-200 text-slate-700 font-semibold rounded-lg shadow-md hover:bg-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-opacity-75 transition duration-150 ease-in-out">
              Reset
            </button>
          </div>
        </section>

        {/* OUTPUTS SECTION */}
        {outputs && (
          <section>
            <h2 className="text-2xl font-semibold text-slate-700 mb-4 border-b pb-2">Financial Analysis</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
              <OutputDisplay label="Full Cost per Service" value={formatCurrency(outputs.fullCostPerService)} tooltip="Absorption Cost: Total cost (direct + all indirect) to perform one service, based on your actual utilization." />
              <OutputDisplay label="Utilized Capacity Cost" value={formatCurrency(outputs.fullCostAtIdealCapacity)} tooltip="Theoretical Cost: The cost per service where indirect costs of idle time are excluded, showing a more efficient cost basis." />
              <OutputDisplay label="Variable Cost per Service" value={formatCurrency(outputs.variableCostPerService)} tooltip="Cost that varies directly with each service (materials + operator wage)." />
              <OutputDisplay label="Suggested Price" value={formatCurrency(outputs.suggestedPrice)} tooltip="Calculated price based on your 'Full Cost' and desired profit multiplier." />
              <OutputDisplay label="Total Monthly Fixed Cost" value={formatCurrency(outputs.totalIndirectCostPerMonth)} tooltip="The sum of all your monthly indirect (fixed) costs." />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow lg:col-span-1">
                  <h3 className="text-lg font-semibold mb-4 text-center text-teal-700">Performance & Goal Analysis</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <OutputDisplay label="Est. Net Profit/Month" value={formatCurrency(outputs.netProfitPerMonth)} tooltip="Your estimated total monthly profit after all costs (variable and fixed) are subtracted from your revenue." />
                      <OutputDisplay label="Est. Net Profit Margin" value={`${formatNumber(outputs.netProfitMargin)}%`} tooltip="The percentage of revenue that turns into profit. A key indicator of your clinic's profitability." />
                      <OutputDisplay label="Breakeven Patients/Month" value={formatNumber(outputs.breakevenPatientsPerMonth)} tooltip="Number of patients needed per month to cover all costs." />
                      <OutputDisplay label="Cost of Unutilized Capacity" value={formatCurrency(outputs.costOfUnutilizedCapacity)} tooltip="The portion of your fixed monthly costs that are not covered by revenue-generating activities due to idle time." />
                      <OutputDisplay label="Clinic Utilization Rate" value={`${formatNumber(outputs.utilizationRate)}%`} tooltip="The percentage of available working hours that are actually utilized for patient services. Calculated from your inputs." />
                      <OutputDisplay label="Clinic Cost per Hour" value={formatCurrency(outputs.clinicOperationalCostPerHour)} tooltip="The base cost of running your clinic for every available hour, calculated from your total fixed costs." />
                      <OutputDisplay label="Projected Cost (Next Year)" value={formatCurrency(outputs.costWithInflationPerService)} tooltip="Projects the 'Full Cost per Service' for next year by applying the annual inflation rate." />
                      <OutputDisplay label="Lost Revenue (Unutilized)" value={formatCurrency(outputs.revenueLostFromUnutilizedCapacity)} tooltip="Potential revenue lost based on your average patient revenue and unutilized clinic hours." />
                  </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow lg:col-span-1">
                  <BreakdownPieChart 
                    title="Cost per Service Breakdown"
                    data={outputs.serviceCostBreakdown}
                  />
              </div>
              <div className="bg-white p-6 rounded-lg shadow lg:col-span-1">
                  <BreakdownPieChart 
                    title="Monthly Revenue Allocation"
                    data={outputs.revenueAllocationBreakdown}
                  />
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default App;
