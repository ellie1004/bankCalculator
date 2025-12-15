import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  Building2, 
  Stethoscope, 
  Pill, 
  Syringe, 
  ChevronDown, 
  Info, 
  Activity,
  CreditCard
} from 'lucide-react';
import { CalculatorState, Mode, Generation, CoverageRatio, HospitalType, CalculationResult } from './types';
import { calculateIndemnity } from './utils/calculator';
import { InputGroup } from './components/InputGroup';
import { ResultCard } from './components/ResultCard';

const App: React.FC = () => {
  const [state, setState] = useState<CalculatorState>({
    mode: 'outpatient',
    generation: '4',
    coverageRatio: '0.9',
    hospitalType: '10000',
    medSalary: 0,
    medNonSalary: 0,
    pharmTotal: 0,
    isPharmDetail: false,
    pharmSalary: 0,
    pharmNonSalary: 0,
    specDosu: 0,
    specJusa: 0,
    specMri: 0,
  });

  const [result, setResult] = useState<CalculationResult | null>(null);

  const handleCalculate = () => {
    const res = calculateIndemnity(state);
    setResult(res);
    // Smooth scroll to result
    setTimeout(() => {
        document.getElementById('result-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const updateState = (updates: Partial<CalculatorState>) => {
    setState(prev => ({ ...prev, ...updates }));
    setResult(null); // Reset result on change to encourage re-calculation
  };

  // Helper to check if special input is needed
  const isSpecialNeeded = ['3', '4'].includes(state.generation);
  const isRatioNeeded = state.generation === '2';

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        
        {/* Header */}
        <header className="text-center space-y-2 mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-blue-600 rounded-xl shadow-lg shadow-blue-200 mb-2">
            <Calculator className="text-white w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">뱅크다이어리 통합 실손 계산기</h1>
          <p className="text-slate-500 text-sm font-medium">복잡한 실손의료비, 세대별 약관에 맞춰 정확하게 계산하세요.</p>
        </header>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
          
          {/* Tabs */}
          <div className="flex border-b border-slate-100">
            <button 
              onClick={() => updateState({ mode: 'outpatient' })}
              className={`flex-1 py-4 text-sm font-bold transition-colors flex items-center justify-center gap-2 ${
                state.mode === 'outpatient' 
                ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Building2 size={18} />
              통원 (외래/약제)
            </button>
            <button 
              onClick={() => updateState({ mode: 'inpatient' })}
              className={`flex-1 py-4 text-sm font-bold transition-colors flex items-center justify-center gap-2 ${
                state.mode === 'inpatient' 
                ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Activity size={18} />
              입원 (병원비)
            </button>
          </div>

          <div className="p-6 space-y-8">
            
            {/* 1. Configuration Section */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-slate-800 font-bold text-lg pb-2 border-b border-slate-100">
                <CreditCard size={20} className="text-blue-500" />
                <h2>가입 정보 설정</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">실손 세대</label>
                  <div className="relative">
                    <select 
                      value={state.generation}
                      onChange={(e) => updateState({ generation: e.target.value as Generation })}
                      className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-3 px-4 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-blue-500 transition-colors"
                    >
                      <option value="4">4세대 (2021.7 ~ 현재)</option>
                      <option value="3">3세대 (2017.4 ~ 2021.6)</option>
                      <option value="2">2세대 (2009.10 ~ 2017.3)</option>
                      <option value="1">1세대 (2009.9 이전)</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                      <ChevronDown size={16} />
                    </div>
                  </div>
                </div>

                {isRatioNeeded && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">2세대 보장 비율</label>
                    <div className="relative">
                      <select 
                        value={state.coverageRatio}
                        onChange={(e) => updateState({ coverageRatio: e.target.value as CoverageRatio })}
                        className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-3 px-4 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-blue-500 transition-colors"
                      >
                        <option value="0.9">표준형 (90% 보장)</option>
                        <option value="0.8">선택형 (80% 보장)</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                        <ChevronDown size={16} />
                      </div>
                    </div>
                  </div>
                )}

                {state.mode === 'outpatient' && (
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">병원 규모 (통원 공제)</label>
                    <div className="relative">
                      <select 
                        value={state.hospitalType}
                        onChange={(e) => updateState({ hospitalType: e.target.value as HospitalType })}
                        className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-3 px-4 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-blue-500 transition-colors"
                      >
                        <option value="10000">의원 (1만원 공제)</option>
                        <option value="15000">병원/종합병원 (1.5만원 공제)</option>
                        <option value="20000">상급종합병원 (2만원 공제)</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                        <ChevronDown size={16} />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {state.generation === '1' && (
                <div className="bg-blue-50 border border-blue-100 text-blue-800 p-3 rounded-lg text-sm flex items-center gap-2 mt-2">
                  <Info size={16} className="shrink-0 text-blue-600" />
                  <span className="font-semibold">1세대 - 통원공제 5천원, 입원 시 공제 없음</span>
                </div>
              )}

              {state.mode === 'inpatient' && (
                <div className="bg-slate-100 text-slate-700 p-4 rounded-lg text-sm flex gap-3 items-start">
                  <Info size={18} className="shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold mb-1">입원 의료비 안내</p>
                    <p className="opacity-90">입원 의료비는 최대 5천만원 한도이며, 퇴원 시 처방받은 약제비도 입원 의료비에 포함하여 계산됩니다.</p>
                  </div>
                </div>
              )}
            </section>

            {/* 2. Medical Expenses */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-slate-800 font-bold text-lg pb-2 border-b border-slate-100">
                <Stethoscope size={20} className="text-emerald-500" />
                <h2>{state.mode === 'outpatient' ? '외래 의료비 (영수증)' : '입원 의료비 (병원비)'}</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputGroup 
                  label="급여 본인부담금" 
                  value={state.medSalary} 
                  onChange={(val) => updateState({ medSalary: val })}
                />
                <InputGroup 
                  label="비급여 (3대비급여 제외)" 
                  value={state.medNonSalary} 
                  onChange={(val) => updateState({ medNonSalary: val })}
                />
              </div>
            </section>

            {/* 3. Pharmacy Expenses */}
            <section className="space-y-4 bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
              <div className="flex items-center justify-between pb-2 border-b border-emerald-100">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-lg">
                  <Pill size={20} className="text-emerald-600" />
                  <h2>{state.mode === 'outpatient' ? '약제비 (처방조제)' : '퇴원 약제비'}</h2>
                </div>
                <button 
                  onClick={() => updateState({ isPharmDetail: !state.isPharmDetail })}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all font-semibold ${
                    state.isPharmDetail 
                    ? 'bg-emerald-600 text-white border-emerald-600' 
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {state.isPharmDetail ? '간편입력 전환' : '상세입력(급여/비급여)'}
                </button>
              </div>

              {!state.isPharmDetail ? (
                <div>
                  <InputGroup 
                    label="약제비 총액 (환자부담금)" 
                    value={state.pharmTotal} 
                    onChange={(val) => updateState({ pharmTotal: val })}
                  />
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Info size={12} />
                    급여/비급여 구분이 필요하면 상단 버튼을 눌러주세요.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                   <InputGroup 
                    label="약제비 [급여]" 
                    value={state.pharmSalary} 
                    onChange={(val) => updateState({ pharmSalary: val })}
                  />
                   <InputGroup 
                    label="약제비 [비급여]" 
                    value={state.pharmNonSalary} 
                    onChange={(val) => updateState({ pharmNonSalary: val })}
                  />
                </div>
              )}
            </section>

            {/* 4. Special Expenses (Conditional) */}
            {isSpecialNeeded && (
              <section className="space-y-4 bg-amber-50/50 p-4 rounded-xl border border-amber-100">
                <div className="flex flex-col md:flex-row md:items-center justify-between pb-2 border-b border-amber-100 gap-2">
                  <div className="flex items-center gap-2 text-slate-800 font-bold text-lg">
                    <Syringe size={20} className="text-amber-600" />
                    <h2>3대 비급여 특약</h2>
                  </div>
                  <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-1 rounded">3·4세대 별도 보상</span>
                </div>
                
                <p className="text-xs text-amber-800/80 mb-2">
                   ※ 입/통원 관계없이 특약에서 별도 공제 및 보상됩니다. (영수증에 있어도 여기에 입력)
                </p>

                <div className="space-y-3">
                    <InputGroup 
                        label="도수·충격파·증식치료" 
                        value={state.specDosu} 
                        onChange={(val) => updateState({ specDosu: val })}
                    />
                    <InputGroup 
                        label="비급여 주사료 (마늘주사 등)" 
                        value={state.specJusa} 
                        onChange={(val) => updateState({ specJusa: val })}
                    />
                    <InputGroup 
                        label="비급여 MRI / MRA" 
                        value={state.specMri} 
                        onChange={(val) => updateState({ specMri: val })}
                    />
                </div>
              </section>
            )}

            <button 
                onClick={handleCalculate}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white text-lg font-bold py-4 rounded-xl shadow-lg shadow-slate-200 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
                <Calculator size={20} />
                계산 실행하기
            </button>
            
          </div>
        </div>

        {/* Results Section */}
        {result && (
            <div id="result-section" className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-slate-900 p-4 text-white flex justify-between items-center">
                    <h3 className="font-bold text-lg">계산 결과 리포트</h3>
                    <span className="text-xs bg-slate-700 px-2 py-1 rounded text-slate-300">예상 지급액</span>
                </div>
                <div className="p-6">
                    {result.items.length === 0 ? (
                        <div className="text-center py-8 text-slate-500">
                            지급 대상 금액이 없습니다.
                        </div>
                    ) : (
                        <div>
                            {result.items.map((item, idx) => (
                                <ResultCard key={idx} item={item} />
                            ))}
                            
                            <div className="mt-6 pt-6 border-t border-slate-100">
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-500 font-medium">총 지급 보험금</span>
                                    <span className="text-3xl font-bold text-blue-600">{result.totalPayout.toLocaleString()}원</span>
                                </div>
                                <p className="text-right text-xs text-slate-400 mt-2">
                                    * 위 계산 결과는 모의 계산이며, 실제 지급액은 보험사 심사 결과에 따라 달라질 수 있습니다.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default App;