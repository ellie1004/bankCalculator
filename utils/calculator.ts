import { CalculatorState, CalculationResult, CalculationResultItem } from '../types';

export const calculateIndemnity = (state: CalculatorState): CalculationResult => {
  const {
    mode,
    generation,
    coverageRatio,
    hospitalType,
    medSalary,
    medNonSalary,
    isPharmDetail,
    pharmTotal,
    pharmSalary,
    pharmNonSalary,
    specDosu,
    specJusa,
    specMri,
  } = state;

  // Resolve pharmacy amounts
  let pSal = 0;
  let pNonSal = 0;
  
  if (isPharmDetail) {
    pSal = pharmSalary;
    pNonSal = pharmNonSalary;
  } else {
    // If simple input, treat total as salary for calculation logic consistency 
    // (though in reality strictly simple input usually assumes mixed, 
    // original code assigned it to salary var for convenience)
    pSal = pharmTotal;
  }

  const pTotal = pSal + pNonSal;
  const items: CalculationResultItem[] = [];
  let totalPay = 0;

  // Helper to add items
  const addItem = (item: CalculationResultItem) => {
    items.push(item);
    totalPay += item.payout;
  };

  // --- Inpatient Logic ---
  if (mode === 'inpatient') {
    const totalSal = medSalary + pSal;
    const totalNonSal = medNonSalary + pNonSal;
    const totalMed = totalSal + totalNonSal;

    if (totalMed > 0) {
      let dedFinal = 0;
      let pay = 0;

      if (generation === '4') {
        dedFinal = (totalSal * 0.2) + (totalNonSal * 0.3);
        pay = Math.max(0, totalMed - dedFinal);
      } else if (generation === '3') {
        dedFinal = (totalSal * 0.1) + (totalNonSal * 0.2);
        pay = Math.max(0, totalMed - dedFinal);
      } else if (generation === '2') {
        const ratio = parseFloat(coverageRatio);
        const selfRatio = 1 - ratio;
        dedFinal = totalMed * selfRatio;
        pay = Math.max(0, totalMed - dedFinal);
      } else {
        // Gen 1
        dedFinal = 0;
        pay = totalMed;
      }

      addItem({
        type: 'base',
        title: `입원 의료비 (${generation}세대)`,
        totalAmount: totalMed,
        deductible: dedFinal,
        payout: pay,
        note: generation === '2' ? `본인부담 ${(1-parseFloat(coverageRatio))*100}%` : undefined
      });
    }

    // Special Items (Gen 3 & 4 only) - Calculated even during inpatient
    if (generation === '3' || generation === '4') {
      const minDed = generation === '4' ? 30000 : 20000;
      addItemFromSpecial(specDosu, "도수치료/체외충격파/증식치료", minDed, addItem);
      addItemFromSpecial(specJusa, "비급여 주사료", minDed, addItem);
      addItemFromSpecial(specMri, "MRI/MRA", minDed, addItem);
    }

  } 
  // --- Outpatient Logic ---
  else {
    const hospMinDed = parseInt(hospitalType);

    if (generation === '4') {
      // Gen 4: Integrated (Med + Pharm)
      const sumSal = medSalary + pSal;
      const sumNonSal = medNonSalary + pNonSal;
      const totalBase = sumSal + sumNonSal;

      if (totalBase > 0) {
        const dedCalc = (sumSal * 0.2) + (sumNonSal * 0.3);
        const dedFinal = Math.max(dedCalc, hospMinDed);
        let pay = Math.max(0, totalBase - dedFinal);
        if (pay > 200000) pay = 200000; // 200k limit

        addItem({
            type: 'merged',
            title: '통합 실손 (외래+약제)',
            totalAmount: totalBase,
            deductible: dedFinal,
            payout: pay,
            note: '회당 한도 20만원'
        });
      }

      // Specials
      addItemFromSpecial(specDosu, "도수치료/체외충격파/증식치료", 30000, addItem);
      addItemFromSpecial(specJusa, "비급여 주사료", 30000, addItem);
      addItemFromSpecial(specMri, "MRI/MRA", 30000, addItem);

    } else if (generation === '3') {
      // Gen 3: Separate Med / Pharm
      const medTotal = medSalary + medNonSalary;
      if (medTotal > 0) {
        const dedCalc = (medSalary * 0.1) + (medNonSalary * 0.2);
        const dedFinal = Math.max(dedCalc, hospMinDed);
        let pay = Math.max(0, medTotal - dedFinal);
        if (pay > 250000) pay = 250000;

        addItem({
            type: 'base',
            title: '외래 의료비',
            totalAmount: medTotal,
            deductible: dedFinal,
            payout: pay,
            note: '회당 한도 25만원'
        });
      }

      if (pTotal > 0) {
        const dedCalc = (pSal * 0.1) + (pNonSal * 0.2);
        const dedFinal = Math.max(dedCalc, 8000);
        let pay = Math.max(0, pTotal - dedFinal);
        if (pay > 50000) pay = 50000;

        addItem({
            type: 'pharm',
            title: '약제비',
            totalAmount: pTotal,
            deductible: dedFinal,
            payout: pay,
            note: '회당 한도 5만원'
        });
      }

      // Specials
      addItemFromSpecial(specDosu, "도수치료/체외충격파/증식치료", 20000, addItem);
      addItemFromSpecial(specJusa, "비급여 주사료", 20000, addItem);
      addItemFromSpecial(specMri, "MRI/MRA", 20000, addItem);

    } else if (generation === '2') {
      // Gen 2: Separate
      const ratio = parseFloat(coverageRatio);
      const selfRatio = 1 - ratio;
      
      const medTotal = medSalary + medNonSalary;
      if (medTotal > 0) {
        const dedFinal = Math.max(medTotal * selfRatio, hospMinDed);
        let pay = Math.max(0, medTotal - dedFinal);
        if (pay > 250000) pay = 250000;

        addItem({
            type: 'base',
            title: '외래 의료비',
            totalAmount: medTotal,
            deductible: dedFinal,
            payout: pay,
            note: '회당 한도 25만원'
        });
      }

      if (pTotal > 0) {
        const dedFinal = 8000;
        let pay = Math.max(0, pTotal - dedFinal);
        if (pay > 50000) pay = 50000;

        addItem({
            type: 'pharm',
            title: '약제비',
            totalAmount: pTotal,
            deductible: 8000,
            payout: pay,
            note: '회당 한도 5만원 / 공제 8천원 정액'
        });
      }

    } else {
        // Gen 1: Integrated
        const total = medSalary + medNonSalary + pTotal;
        if (total > 0) {
            const dedFinal = 5000;
            let pay = Math.max(0, total - dedFinal);
            if (pay > 100000) pay = 100000;

            addItem({
                type: 'base',
                title: '통합 의료비 (1세대)',
                totalAmount: total,
                deductible: dedFinal,
                payout: pay,
                note: '회당 한도 10만원 / 공제 5천원'
            });
        }
    }
  }

  return { items, totalPayout: totalPay };
};

// Helper for special items (Dosu, Jusa, MRI)
function addItemFromSpecial(cost: number, name: string, minDed: number, addFn: (item: CalculationResultItem) => void) {
    if (cost <= 0) return;
    const ded = Math.max(minDed, cost * 0.3);
    const pay = Math.max(0, cost - ded);
    
    addFn({
        type: 'special',
        title: `[특약] ${name}`,
        totalAmount: cost,
        deductible: ded,
        payout: pay,
        note: `공제: MAX(30%, ${minDed.toLocaleString()}원)`
    });
}