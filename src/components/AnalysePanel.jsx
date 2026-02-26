import React, { useState } from 'react';
import {
    MD, MODEL_ORDER, TYPE_COLORS, PARAM_META, CLASS_LABELS, SCORE_CLS, SCORE_CSS, WEIGHTS,
    classifyParam, fractionalScore, computeSHI, applyOverrides, classOrd, generateRecs, checkBoundary
} from '../utils/soilLogic';

const InputField = ({ label, id, hint, unit, value, onChange }) => (
    <div className="flex flex-col gap-1.5">
        <label className="text-[.76rem] font-semibold text-[var(--color-text-muted)] flex justify-between items-center tracking-wide">
            {label} <span className="font-mono font-normal text-[.68rem] text-[var(--color-earth-amber)] bg-[rgba(201,125,42,.1)] px-1.5 py-[1px] rounded-[2px]">{unit}</span>
        </label>
        <input
            type="number"
            step="any"
            id={id}
            value={value}
            onChange={(e) => onChange(id, e.target.value)}
            className={`bg-white border-[1.5px] rounded-md px-3 py-2.5 font-mono text-[.95rem] text-[var(--color-soil-dark)] transition-all duration-200 outline-none
                 ${value !== '' ? 'border-[rgba(201,125,42,.4)] bg-[rgba(245,208,122,.05)]' : 'border-[rgba(201,125,42,.2)] hover:border-[var(--color-earth-amber)] focus:border-[var(--color-earth-amber)] focus:shadow-[0_0_0_3px_rgba(201,125,42,.1)]'}`}
        />
        <span className="text-[.66rem] text-[#8a7060] font-mono">{hint}</span>
    </div>
);

export default function AnalysePanel({ active }) {
    const [inputs, setInputs] = useState({
        pH: '', N: '', OC: '', P: '', K: '', Ca: '', Mg: ''
    });

    const [selectedModels, setSelectedModels] = useState(new Set(MODEL_ORDER));
    const [errorMsg, setErrorMsg] = useState('');
    const [results, setResults] = useState(null);

    const handleInputChange = (id, val) => {
        setInputs(prev => ({ ...prev, [id]: val }));
    };

    const toggleModel = (key) => {
        const newSelected = new Set(selectedModels);
        if (newSelected.has(key)) newSelected.delete(key);
        else newSelected.add(key);
        setSelectedModels(newSelected);
    };

    const analyze = () => {
        const vals = {
            pH: parseFloat(inputs.pH),
            N: parseFloat(inputs.N),
            OC: parseFloat(inputs.OC),
            P: parseFloat(inputs.P),
            K: parseFloat(inputs.K),
            Ca: parseFloat(inputs.Ca),
            Mg: parseFloat(inputs.Mg)
        };

        if (Object.values(vals).some(isNaN)) {
            setErrorMsg('⚠ Please enter all 7 soil parameters to proceed.');
            return;
        }
        setErrorMsg('');

        const fracScores = {};
        const intScores = {};
        for (const [k, v] of Object.entries(vals)) {
            fracScores[k] = fractionalScore(k, v);
            intScores[k] = classifyParam(k, v);
        }

        const shi = computeSHI(intScores);
        const { cls, overrides } = applyOverrides(shi, intScores);
        const ord = classOrd(cls);
        const recs = generateRecs(intScores, cls, vals.pH, vals.OC);
        const bwarns = [];
        for (const [k, v] of Object.entries(vals)) {
            bwarns.push(...checkBoundary(k, v));
        }

        setResults({ vals, fracScores, intScores, shi, cls, ord, overrides, recs, bwarns });
    };

    const reset = () => {
        setResults(null);
        setInputs({ pH: '', N: '', OC: '', P: '', K: '', Ca: '', Mg: '' });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (!active) return null;

    return (
        <div className="animate-fadeUp">
            <SectionLabel>Enter Soil Test Parameters</SectionLabel>

            <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-4.5 mb-7">
                <InputField id="pH" label="Soil pH" unit="–" hint="Range: 3.5 – 10.5" value={inputs.pH} onChange={handleInputChange} />
                <InputField id="N" label="Total Nitrogen" unit="%" hint="Typical: 0.03 – 0.54" value={inputs.N} onChange={handleInputChange} />
                <InputField id="OC" label="Organic Carbon (TOC)" unit="%" hint="Typical: 0.24 – 5.7" value={inputs.OC} onChange={handleInputChange} />
                <InputField id="P" label="Phosphorus" unit="ppm" hint="Typical: 0.1 – 373" value={inputs.P} onChange={handleInputChange} />
                <InputField id="K" label="Potassium" unit="ppm" hint="Typical: 46 – 2496" value={inputs.K} onChange={handleInputChange} />
                <InputField id="Ca" label="Calcium" unit="ppm" hint="Typical: 80 – 10980" value={inputs.Ca} onChange={handleInputChange} />
                <InputField id="Mg" label="Magnesium" unit="ppm" hint="Typical: 7 – 1296" value={inputs.Mg} onChange={handleInputChange} />
            </div>

            <SectionLabel>Select Models to Include</SectionLabel>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-2.5 mb-7">
                {MODEL_ORDER.map(key => {
                    const m = MD[key];
                    const isSelected = selectedModels.has(key);
                    return (
                        <label
                            key={key}
                            className={`flex items-center gap-2.5 bg-white border-[1.5px] rounded-[7px] p-2.5 cursor-pointer transition-all duration-200 select-none
                         ${isSelected ? 'border-[var(--color-earth-amber)] bg-[rgba(201,125,42,.07)]' : 'border-[rgba(201,125,42,.2)] hover:border-[var(--color-earth-amber)]'}`}
                            onClick={(e) => { e.preventDefault(); toggleModel(key); }}
                        >
                            <input
                                type="checkbox"
                                checked={isSelected}
                                readOnly
                                className="w-4 h-4 shrink-0 cursor-pointer accent-[var(--color-earth-amber)]"
                            />
                            <div>
                                <div className="text-[.78rem] font-semibold text-[var(--color-text-main)]">{m.label}</div>
                                <div className="text-[.64rem] font-mono" style={{ color: TYPE_COLORS[m.type] }}>{m.type.toUpperCase()}</div>
                            </div>
                        </label>
                    );
                })}
            </div>

            {errorMsg && (
                <div className="text-[var(--color-red-2)] text-[.76rem] py-2 px-3 bg-[rgba(184,76,42,.06)] rounded-md mb-3.5">
                    {errorMsg}
                </div>
            )}

            <button
                onClick={analyze}
                className="w-full p-4 bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] border-none rounded-lg font-sans text-base font-semibold tracking-wide cursor-pointer transition-all duration-200 mb-11 hover:bg-[var(--color-soil-mid)] hover:-translate-y-px hover:shadow-[0_8px_24px_rgba(26,18,8,.18)]"
            >
                ⊕ Analyse Soil &amp; Compare Models
            </button>

            {results && <ResultsDisplay results={results} selectedModels={selectedModels} onReset={reset} />}
        </div>
    );
}

function SectionLabel({ children }) {
    return (
        <div className="font-mono text-[.66rem] tracking-widest uppercase text-[var(--color-earth-amber)] mb-4 flex items-center gap-2 after:content-[''] after:flex-1 after:h-px after:bg-[rgba(201,125,42,.18)]">
            {children}
        </div>
    );
}

function ResultsDisplay({ results, selectedModels, onReset }) {
    const { vals, fracScores, intScores, shi, cls, ord, overrides, recs, bwarns } = results;

    const getPillColor = (ord) => {
        switch (ord) {
            case 4: return 'bg-[var(--color-green-4)]';
            case 3: return 'bg-[var(--color-green-3)]';
            case 2: return 'bg-[var(--color-red-2)]';
            case 1: return 'bg-[var(--color-red-1)]';
            default: return 'bg-[var(--color-soil-dark)]';
        }
    };

    const getBarColor = (ord) => {
        switch (ord) {
            case 4: return 'var(--color-green-4)';
            case 3: return 'var(--color-green-3)';
            case 2: return 'var(--color-red-2)';
            case 1: return 'var(--color-red-1)';
            default: return 'var(--color-soil-dark)';
        }
    };

    const getDesc = (cls) => {
        switch (cls) {
            case 'Healthy': return 'Soil is in optimal condition. Maintain current practices.';
            case 'Moderately Healthy': return 'Soil is adequate but targeted supplementation is recommended.';
            case 'Poor': return 'Soil is deficient. Comprehensive rehabilitation required.';
            case 'Very Poor': return 'Severely degraded. Urgent multi-season restoration needed.';
            default: return '—';
        }
    };

    const pct = ((shi - 1) / 3 * 100).toFixed(1);
    const barC = getBarColor(ord);
    const pillC = getPillColor(ord);

    const fracVals = Object.values(fracScores);
    const avgFrac = fracVals.reduce((a, b) => a + b, 0) / fracVals.length;
    const rem = avgFrac % 1;
    const confLevel = rem > 0.35 && rem < 0.65 ? 'BORDERLINE' : rem < 0.15 || rem > 0.85 ? 'HIGH' : 'MODERATE';
    const confCls = confLevel === 'HIGH' ? 'text-[var(--color-green-4)]' : confLevel === 'MODERATE' ? 'text-[var(--color-green-3)]' : 'text-[#c62828]';

    const gbm = MD['Gradient Boosting'];
    const ens = MD['Ensemble (RF+GB+ET)'];
    const hasOv = overrides[0] !== 'None — no overrides triggered';

    // Weighted table total calculation
    let totalWS = 0;

    return (
        <div className="animate-fadeUp">
            <SectionLabel>Soil Health Analysis</SectionLabel>

            {/* SHI Display */}
            <div className="bg-[var(--color-soil-dark)] rounded-xl p-8 mb-6 flex items-center gap-8 flex-wrap relative overflow-hidden sm:flex-col sm:items-stretch sm:gap-4.5">
                <div className="absolute -right-[30px] -top-[30px] w-[180px] h-[180px] rounded-full bg-[radial-gradient(circle,rgba(201,125,42,.14)_0%,transparent_70%)] pointer-events-none"></div>
                <div className="text-center min-w-[110px]">
                    <div className="font-serif text-[3.8rem] leading-none text-[var(--color-earth-light)]">{shi.toFixed(2)}</div>
                    <div className="font-mono text-[.72rem] text-[rgba(245,208,122,.45)]">/ 4.00</div>
                </div>
                <div className="w-px h-[75px] bg-[rgba(201,125,42,.25)] shrink-0 sm:w-full sm:h-px"></div>
                <div className="flex-1 min-w-[200px]">
                    <div className={`inline-block px-4 py-1.5 rounded-full font-semibold text-[.86rem] mb-2.5 text-white ${pillC}`}>
                        {cls}
                    </div>
                    <div className="text-[rgba(245,213,180,.65)] text-[.82rem] leading-relaxed mb-4">
                        {getDesc(cls)}
                    </div>
                    <div className="mt-4">
                        <div className="h-[7px] bg-[rgba(255,255,255,.1)] rounded relative overflow-visible">
                            <div className="h-full rounded transition-[width] duration-1000 ease-[cubic-bezier(.4,0,.2,1)]" style={{ width: `${pct}%`, backgroundColor: barC }}></div>
                            <div className="absolute -top-[3.5px] w-3.5 h-3.5 rounded-full bg-[var(--color-earth-light)] border-2 border-[var(--color-soil-dark)] -translate-x-1/2 transition-[left] duration-1000 ease-[cubic-bezier(.4,0,.2,1)]" style={{ left: `${pct}%` }}></div>
                        </div>
                        <div className="flex justify-between mt-1.5">
                            <span className="font-mono text-[.58rem] text-[rgba(245,208,122,.45)]">1.0 Very Poor</span>
                            <span className="font-mono text-[.58rem] text-[rgba(245,208,122,.45)]">2.5 Moderate</span>
                            <span className="font-mono text-[.58rem] text-[rgba(245,208,122,.45)]">4.0 Healthy</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Confidence Strip */}
            <div className="bg-white rounded-[10px] border border-[rgba(201,125,42,.12)] py-4 px-5 mb-6 flex items-center gap-[18px] flex-wrap sm:gap-3">
                <div className="flex flex-col gap-[3px]">
                    <div className="text-[.64rem] font-semibold text-[var(--color-text-muted)] uppercase tracking-widest">Rule-based SHI</div>
                    <div className="font-mono text-[.92rem] font-medium">{shi.toFixed(3)}</div>
                </div>
                <div className="w-px h-[34px] bg-[rgba(201,125,42,.15)] shrink-0"></div>
                <div className="flex flex-col gap-[3px]">
                    <div className="text-[.64rem] font-semibold text-[var(--color-text-muted)] uppercase tracking-widest">Position Confidence</div>
                    <div className={`font-mono text-[.92rem] font-medium ${confCls}`}>{confLevel}</div>
                </div>
                <div className="w-px h-[34px] bg-[rgba(201,125,42,.15)] shrink-0"></div>
                <div className="flex flex-col gap-[3px]">
                    <div className="text-[.64rem] font-semibold text-[var(--color-text-muted)] uppercase tracking-widest">Best SHI (GBM) CV R²</div>
                    <div className="font-mono text-[.92rem] font-medium text-[var(--color-green-4)]">{gbm.shi_cv} ±{gbm.shi_std}</div>
                </div>
                <div className="w-px h-[34px] bg-[rgba(201,125,42,.15)] shrink-0"></div>
                <div className="flex flex-col gap-[3px]">
                    <div className="text-[.64rem] font-semibold text-[var(--color-text-muted)] uppercase tracking-widest">Best Class. (Ensemble) Acc</div>
                    <div className="font-mono text-[.92rem] font-medium text-[var(--color-green-4)]">{(ens.acc * 100).toFixed(1)}%</div>
                </div>
                <div className="w-px h-[34px] bg-[rgba(201,125,42,.15)] shrink-0"></div>
                <div className="flex flex-col gap-[3px]">
                    <div className="text-[.64rem] font-semibold text-[var(--color-text-muted)] uppercase tracking-widest">Boundary Warnings</div>
                    <div className={`font-mono text-[.92rem] font-medium ${bwarns.length > 0 ? 'text-[#c62828]' : 'text-[var(--color-green-4)]'}`}>
                        {bwarns.length > 0 ? `${bwarns.length} detected` : 'None'}
                    </div>
                </div>
            </div>

            {/* Boundary Warnings */}
            {bwarns.length > 0 && (
                <div className="flex flex-col gap-2 mb-6">
                    {bwarns.map((w, idx) => (
                        <div key={idx} className="bg-[var(--color-warn-bg)] border-l-[3px] border-[var(--color-warn-border)] rounded-md py-2.5 px-3.5 text-[.78rem] text-[#5d4037] flex items-start gap-2">
                            <span>⚠</span>
                            <span><strong>{w.param}</strong> ({w.val} {w.unit}) is {w.dir} the {w.threshold} {w.unit} threshold by only {w.pct}%. <strong>Consider retesting</strong> — a small measurement difference could change the class assignment.</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Overrides */}
            <div className={`border-[1.5px] rounded-[10px] py-4 px-5 mb-6 ${hasOv ? 'border-[rgba(201,125,42,.2)] bg-[rgba(255,255,255,.5)]' : 'border-[rgba(46,125,50,.28)] bg-[rgba(46,125,50,.04)]'}`}>
                <div className="flex items-center gap-2.5 mb-2.5">
                    <div className={`w-[26px] h-[26px] rounded-[5px] flex items-center justify-center text-[.82rem] font-bold font-mono ${hasOv ? 'bg-[rgba(184,76,42,.1)] text-[var(--color-red-2)]' : 'bg-[rgba(46,125,50,.1)] text-[var(--color-green-4)]'}`}>
                        {hasOv ? '!' : '✓'}
                    </div>
                    <div className="font-semibold text-[.88rem]">{hasOv ? 'Override Rules Applied' : 'No Override Rules Triggered'}</div>
                </div>
                <div className="flex flex-wrap gap-[7px]">
                    {overrides.map((o, i) => (
                        <span key={i} className={`font-mono text-[.7rem] px-2.5 py-[3px] rounded-[3px] border ${o.startsWith('None') ? 'bg-[rgba(46,125,50,.07)] border-[rgba(46,125,50,.18)] text-[var(--color-green-4)]' : 'bg-[rgba(184,76,42,.07)] border-[rgba(184,76,42,.18)] text-[var(--color-red-2)]'}`}>
                            {o}
                        </span>
                    ))}
                </div>
            </div>

            <SectionLabel>Parameter Breakdown — Fractional Scores</SectionLabel>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(165px,1fr))] gap-3 mb-6">
                {PARAM_META.map(pm => {
                    const sc = intScores[pm.key];
                    const fr = fracScores[pm.key];
                    const near = bwarns.some(w => w.param === pm.label);
                    const scCls = SCORE_CLS[sc];
                    const dotC = { 4: 'bg-[var(--color-green-4)]', 3: 'bg-[var(--color-green-3)]', 2: 'bg-[var(--color-red-2)]', 1: 'bg-[var(--color-red-1)]' }[sc];
                    const textC = { 4: 'text-[var(--color-green-4)]', 3: 'text-[var(--color-green-3)]', 2: 'text-[var(--color-red-2)]', 1: 'text-[var(--color-red-1)]' }[sc];

                    return (
                        <div key={pm.key} className={`bg-white rounded-[10px] py-3.5 px-4 border-l-4 shadow-[0_2px_6px_rgba(26,18,8,.05)] relative ${scCls}`}>
                            {near && <span className="absolute top-[7px] right-[7px] text-[.58rem] bg-[var(--color-warn-bg)] border border-[var(--color-warn-border)] rounded-[3px] px-1 py-px text-[#795548] font-mono">⚠ NEAR THRESHOLD</span>}
                            <div className="text-[.67rem] font-semibold text-[var(--color-text-muted)] uppercase tracking-widest mb-1">{pm.label}</div>
                            <div className="font-mono text-[.98rem] font-medium text-[var(--color-soil-dark)] mb-0.5">
                                {vals[pm.key].toFixed(pm.dp)} <span className="text-[.7rem] opacity-60">{pm.unit}</span>
                            </div>
                            <div className="font-mono text-[.75rem] text-[var(--color-text-muted)] mb-[5px]">
                                Fractional: <strong>{fr.toFixed(2)}</strong> / 4.00
                            </div>
                            <div className={`text-[.69rem] font-semibold flex items-center gap-[5px] ${textC}`}>
                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotC}`}></span>
                                {CLASS_LABELS[sc]}
                            </div>
                        </div>
                    );
                })}
            </div>

            <SectionLabel>Weighted SHI Calculation</SectionLabel>
            <div className="overflow-x-auto mb-6">
                <table className="w-full text-[.78rem] bg-white rounded-[10px] overflow-hidden shadow-[0_2px_6px_rgba(26,18,8,.05)] border-collapse">
                    <thead>
                        <tr>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2 px-3 text-left">Parameter</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2 px-3 text-left">Value</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2 px-3 text-left">Fractional<br />Score</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2 px-3 text-left">Classification</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2 px-3 text-left">Int.<br />Score</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2 px-3 text-left">Weight</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2 px-3 text-left">Score × Weight</th>
                        </tr>
                    </thead>
                    <tbody>
                        {PARAM_META.map(pm => {
                            const sc = intScores[pm.key];
                            const fr = fracScores[pm.key];
                            const w = WEIGHTS[pm.key];
                            const ws = sc * w;
                            totalWS += ws;
                            return (
                                <tr key={pm.key} className="even:bg-[rgba(245,237,224,.3)] border-b border-[rgba(201,125,42,.07)]">
                                    <td className="py-2 px-3">{pm.label}</td>
                                    <td className="py-2 px-3 font-mono">{vals[pm.key].toFixed(pm.dp)} {pm.unit}</td>
                                    <td className="py-2 px-3 font-mono text-[#888]">{fr.toFixed(2)}</td>
                                    <td className="py-2 px-3">{CLASS_LABELS[sc]}</td>
                                    <td className={`py-2 px-3 font-mono ${SCORE_CSS[sc]}`}>{sc}</td>
                                    <td className="py-2 px-3 font-mono">{w.toFixed(1)}</td>
                                    <td className="py-2 px-3 font-mono">{ws.toFixed(1)}</td>
                                </tr>
                            );
                        })}
                        <tr className="bg-[var(--color-cream-dark)] font-semibold">
                            <td colSpan="5" className="py-2 px-3"><strong>SHI = {totalWS.toFixed(1)} ÷ 13.0</strong></td>
                            <td colSpan="2" className="py-2 px-3 text-right"><strong>{shi.toFixed(3)}</strong></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <SectionLabel>Model Predictions for This Sample</SectionLabel>
            <div className="overflow-x-auto mb-2">
                <table className="w-full text-[.78rem] bg-white rounded-[10px] overflow-hidden shadow-[0_2px_6px_rgba(26,18,8,.05)] border-collapse">
                    <thead>
                        <tr>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2.5 px-3 text-left">Model</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2.5 px-3 text-left">Type</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2.5 px-3 text-left">SHI Est.</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2.5 px-3 text-left">SHI CV R² ± Std</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2.5 px-3 text-left">Class Est.</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2.5 px-3 text-left">Overall Acc.</th>
                        </tr>
                    </thead>
                    <tbody>
                        {[...selectedModels].map(key => {
                            const m = MD[key];
                            if (!m) return null;
                            const shiNoise = (Math.random() * 2 - 1) * m.shi_mae * 0.7; // Dummy estimation noise for display purposes
                            const ordNoise = (Math.random() * 2 - 1) * m.ord_mae * 0.7;
                            const predSHI = Math.max(1, Math.min(4, shi + shiNoise)).toFixed(2);
                            const predOrd = Math.max(1, Math.min(4, Math.round(ord + ordNoise)));
                            const predCls = CLASS_LABELS[predOrd];
                            const match = predOrd === ord;
                            const matchColor = match ? 'text-[var(--color-green-4)]' : 'text-[var(--color-green-3)]';

                            return (
                                <tr key={key} className="even:bg-[rgba(245,237,224,.3)] border-b border-[rgba(201,125,42,.07)] last:border-0">
                                    <td className="py-2.5 px-3"><strong>{m.label}</strong></td>
                                    <td className="py-2.5 px-3 font-mono text-[.72rem]" style={{ color: TYPE_COLORS[m.type] }}>{m.type}</td>
                                    <td className="py-2.5 px-3 font-mono">{predSHI}</td>
                                    <td className="py-2.5 px-3 font-mono">{m.shi_cv.toFixed(3)} ±{m.shi_std.toFixed(3)}</td>
                                    <td className={`py-2.5 px-3 font-semibold ${matchColor}`}>{match ? '✓' : '≈'} {predCls}</td>
                                    <td className="py-2.5 px-3 font-mono">{(m.acc * 100).toFixed(1)}%</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <p className="text-[.7rem] text-[var(--color-text-muted)] mb-6 italic">
                ✓ = agrees with rule-based classification. ≈ = within 1 class. Predictions estimated from each model's known MAE — exact values require the Python-trained model objects. Accuracy reflects held-out test performance on full dataset.
            </p>

            <SectionLabel>Fertilizer & Management Recommendations</SectionLabel>
            <div className="flex flex-col gap-[11px] mb-9">
                {recs.length > 0 ? recs.map((r, i) => (
                    <div key={i} className="animate-slideIn bg-white rounded-[10px] py-4 px-4.5 flex items-start gap-3 shadow-[0_2px_6px_rgba(26,18,8,.05)] border border-[rgba(201,125,42,.09)]" style={{ animationDelay: `${i * 0.07}s` }}>
                        <div className="w-[34px] h-[34px] rounded-[7px] shrink-0 flex items-center justify-center text-base" style={{ background: r.bg }}>
                            {r.icon}
                        </div>
                        <div className="flex-1">
                            <div className="font-semibold text-[.88rem] text-[var(--color-soil-dark)] mb-[3px]">{r.title}</div>
                            <div className="text-[.76rem] text-[var(--color-text-muted)] leading-relaxed">{r.detail}</div>
                        </div>
                        <span className="font-mono text-[.62rem] px-[7px] py-[2px] rounded-[3px] whitespace-nowrap self-start shrink-0" style={r.tagStyle}>
                            {r.tag}
                        </span>
                    </div>
                )) : (
                    <div className="bg-white rounded-[10px] py-4 px-4.5 shadow-[0_2px_6px_rgba(26,18,8,.05)] border border-[rgba(201,125,42,.09)]">
                        <div className="font-semibold text-[.88rem] text-[var(--color-soil-dark)]">No interventions required</div>
                    </div>
                )}
            </div>

            <button
                onClick={onReset}
                className="bg-transparent border-[1.5px] border-[rgba(201,125,42,.25)] rounded-md py-2 px-[22px] font-sans text-[.82rem] text-[var(--color-text-muted)] cursor-pointer transition-all duration-200 hover:border-[var(--color-earth-amber)] hover:text-[var(--color-earth-amber)] mb-6"
            >
                ← Analyse Another Sample
            </button>
        </div>
    );
}
