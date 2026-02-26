export const MD = {
    'Ridge': { label: 'Ridge Regression', sub: 'Linear · L2 regularisation · StandardScaler', type: 'linear', shi_cv: 0.613, shi_std: 0.042, shi_test: 0.600, shi_mae: 0.2405, ord_cv: 0.542, ord_std: 0.064, ord_test: 0.624, ord_mae: 0.4235, acc: 0.650, note: 'Linear baseline — cannot represent the hard threshold boundaries in the SHI scoring rules. Captures ~61% of SHI variance. Confirms non-linearity is critical for this dataset.' },
    'Random Forest': { label: 'Random Forest', sub: 'Ensemble · 300 trees · class_weight balanced', type: 'tree', shi_cv: 0.956, shi_std: 0.009, shi_test: 0.970, shi_mae: 0.0654, ord_cv: 0.913, ord_std: 0.018, ord_test: 0.902, ord_mae: 0.156, acc: 0.882, note: 'Strong all-around performer. Tree splits naturally learn the SHI threshold rules. Low CV std (0.009) = very stable generalisation across folds. Reliable production choice.' },
    'Extra Trees': { label: 'Extra Trees', sub: 'Ensemble · 300 trees · fully randomised splits', type: 'tree', shi_cv: 0.953, shi_std: 0.005, shi_test: 0.959, shi_mae: 0.0761, ord_cv: 0.901, ord_std: 0.009, ord_test: 0.906, ord_mae: 0.1755, acc: 0.901, note: 'Most stable model (CV std = 0.005 for SHI, 0.009 for ordinal). Highest ordinal accuracy (90.1%). Randomised splits reduce variance at slight cost to mean performance.' },
    'Gradient Boosting': { label: 'Gradient Boosting', sub: 'Sequential boosting · 300 est. · lr=0.05 · depth=4', type: 'boost', shi_cv: 0.985, shi_std: 0.003, shi_test: 0.988, shi_mae: 0.0387, ord_cv: 0.914, ord_std: 0.011, ord_test: 0.901, ord_mae: 0.1805, acc: 0.892, note: 'Best SHI model: CV R²=0.985, MAE=0.039. Sequential error correction precisely refines threshold-boundary learning. Recommended for SHI prediction. Lowest variance (std=0.003).', best_shi: true },
    'KNN (scaled)': { label: 'KNN (k=7, scaled)', sub: 'Instance-based · k=7 · StandardScaler', type: 'instance', shi_cv: 0.844, shi_std: 0.006, shi_test: 0.839, shi_mae: 0.1494, ord_cv: 0.728, ord_std: 0.024, ord_test: 0.765, ord_mae: 0.2984, acc: 0.749, note: 'Corrected from earlier unscaled failure. Scaled KNN reaches CV R²=0.844 for SHI — better than linear but below tree ensembles. Higher variance and lower accuracy — not recommended for production.' },
    'Bagging (ET)': { label: 'Bagging Ensemble (ET base)', sub: 'Bootstrap aggregating · 10 bags · 50 ET trees each', type: 'ensemble', shi_cv: 0.946, shi_std: 0.006, shi_test: 0.952, shi_mae: 0.0823, ord_cv: 0.892, ord_std: 0.013, ord_test: 0.896, ord_mae: 0.1943, acc: 0.872, note: 'Double randomisation (bagging + ET) provides stability. Slightly below standalone ET/RF — over-regularisation for this dataset size. Useful when individual trees overfit.' },
    'Ensemble (RF+GB+ET)': { label: 'Voting Ensemble (RF+GB+ET)', sub: 'Averaged predictions · RF + GB + ET · 200 trees each', type: 'ensemble', shi_cv: 0.972, shi_std: 0.005, shi_test: 0.980, shi_mae: 0.0544, ord_cv: 0.916, ord_std: 0.012, ord_test: 0.911, ord_mae: 0.1729, acc: 0.897, note: 'Best classification model: CV R²=0.916, Accuracy=89.7%. Averaging three complementary models reduces individual variance. Recommended for Final Classification prediction.', best_ord: true }
};
export const MODEL_ORDER = ['Ridge', 'Random Forest', 'Extra Trees', 'Gradient Boosting', 'KNN (scaled)', 'Bagging (ET)', 'Ensemble (RF+GB+ET)'];
export const TYPE_COLORS = { linear: '#1565c0', tree: '#2e7d32', boost: '#c62828', instance: '#6a1b9a', ensemble: '#e65100' };

export const WEIGHTS = { pH: 3.0, N: 2.0, OC: 2.5, P: 2.0, K: 1.5, Ca: 1.0, Mg: 1.0 };
export const BOUNDARIES = { pH: [4.5, 5.0, 5.5, 7.0, 7.5, 8.0], N: [0.10, 0.20, 0.30], OC: [1.0, 2.0, 3.0], P: [10, 20, 40], K: [40, 80, 160], Ca: [500, 1000, 2000], Mg: [50, 150, 300] };
export const PARAM_META = [
    { key: 'pH', label: 'Soil pH', unit: '–', dp: 2 },
    { key: 'N', label: 'Total N', unit: '%', dp: 3 },
    { key: 'OC', label: 'Org. Carbon', unit: '%', dp: 2 },
    { key: 'P', label: 'Phosphorus', unit: 'ppm', dp: 1 },
    { key: 'K', label: 'Potassium', unit: 'ppm', dp: 0 },
    { key: 'Ca', label: 'Calcium', unit: 'ppm', dp: 0 },
    { key: 'Mg', label: 'Magnesium', unit: 'ppm', dp: 0 }
];
export const CLASS_LABELS = { 4: 'Healthy', 3: 'Moderately Healthy', 2: 'Poor', 1: 'Very Poor' };
export const SCORE_CLS = { 4: 'border-[var(--color-green-4)]', 3: 'border-[var(--color-green-3)]', 2: 'border-[var(--color-red-2)]', 1: 'border-[var(--color-red-1)]' };
export const SCORE_CSS = { 4: 'text-[var(--color-green-4)] font-semibold', 3: 'text-[var(--color-green-3)] font-semibold', 2: 'text-[var(--color-red-2)] font-semibold', 1: 'text-[var(--color-red-1)] font-semibold' };

export function classifyParam(key, val) {
    if (key === 'pH') {
        if (val < 4.5 || val > 8.0) return 1;
        if ((val >= 4.5 && val < 5.0) || (val > 7.5 && val <= 8.0)) return 2;
        if ((val >= 5.0 && val < 5.5) || (val >= 7.0 && val <= 7.5)) return 3;
        return 4;
    }
    const v = key === 'N' ? val * 100 : val;
    const t = key === 'N' ? [10, 20, 30] : BOUNDARIES[key].slice(0, 3);
    if (v < t[0]) return 1;
    if (v < t[1]) return 2;
    if (v < t[2]) return 3;
    return 4;
}

export function fractionalScore(key, val) {
    const sc = classifyParam(key, val);
    let lo, hi;
    if (key === 'pH') {
        const bands = [[0, 4.5], [4.5, 5.0], [5.0, 5.5], [5.5, 7.0], [7.0, 7.5], [7.5, 8.0], [8.0, 14]];
        for (const b of bands) { if (val >= b[0] && val < b[1]) { lo = b[0]; hi = b[1]; break; } }
        if (!lo && lo !== 0) { lo = 8.0; hi = 14; }
    } else {
        const v = key === 'N' ? val * 100 : val;
        const t = key === 'N' ? [10, 20, 30] : BOUNDARIES[key].slice(0, 3);
        const maxVal = t[2] * 3;
        const bands = [[0, t[0]], [t[0], t[1]], [t[1], t[2]], [t[2], maxVal]];
        const b = bands[sc - 1];
        if (key === 'N') { lo = b[0] / 100; hi = b[1] / 100; }
        else { lo = b[0]; hi = b[1]; }
    }
    const frac = Math.min(1, Math.max(0, (val - lo) / (hi - lo)));
    return sc - 1 + frac;
}

export function checkBoundary(key, val) {
    const v = key === 'N' ? val * 100 : val;
    const bds = key === 'N' ? [10, 20, 30] : BOUNDARIES[key];
    const pm = PARAM_META.find(p => p.key === key);
    const warns = [];
    for (const b of bds) {
        const pct = Math.abs(v - b) / b;
        if (pct <= 0.05) {
            const thr = key === 'N' ? (b / 100).toFixed(2) : b;
            warns.push({ param: pm.label, val: val.toFixed(pm.dp), unit: pm.unit, threshold: thr, dir: v < b ? 'below' : 'above', pct: (pct * 100).toFixed(1) });
        }
    }
    return warns;
}

export function computeSHI(scores) {
    return Object.entries(WEIGHTS).reduce((s, [k, w]) => s + Math.round(scores[k]) * w, 0) / 13.0;
}

export function applyOverrides(shi, scores) {
    const overrides = [];
    let cls = shiClass(shi);
    const vpCount = Object.values(scores).filter(s => Math.round(s) === 1).length;
    if (vpCount >= 3) { overrides.push('R3: 3+ parameters Very Poor'); return { cls: 'Very Poor', overrides }; }
    if (Math.round(scores.pH) === 1) {
        overrides.push('R1: pH Very Poor — cap at Poor');
        if (['Moderately Healthy', 'Healthy'].includes(cls)) cls = 'Poor';
    }
    if (Math.round(scores.pH) === 2) {
        const macroD = ['N', 'P', 'K'].filter(k => Math.round(scores[k]) <= 2).length;
        if (macroD >= 2) { overrides.push('R4: pH Poor + 2+ macros deficient — cap at Poor'); if (['Moderately Healthy', 'Healthy'].includes(cls)) cls = 'Poor'; }
    }
    if (Math.round(scores.OC) === 1) { overrides.push('R2: OC Very Poor — downgrade one level'); cls = downgrade(cls); }
    if (!overrides.length) overrides.push('None — no overrides triggered');
    return { cls, overrides };
}

export function shiClass(shi) {
    if (shi >= 3.5) return 'Healthy';
    if (shi >= 2.5) return 'Moderately Healthy';
    if (shi >= 1.5) return 'Poor';
    return 'Very Poor';
}

export function classOrd(cls) { return { Healthy: 4, 'Moderately Healthy': 3, Poor: 2, 'Very Poor': 1 }[cls] || 2; }

function downgrade(cls) { const o = ['Healthy', 'Moderately Healthy', 'Poor', 'Very Poor']; const i = o.indexOf(cls); return i < o.length - 1 ? o[i + 1] : cls; }

export function generateRecs(sc, cls, ph, oc) {
    const recs = [];
    const s = k => Math.round(sc[k]);
    if (ph > 7.5) recs.push({ icon: '🔆', bg: 'rgba(255,152,0,.1)', title: 'Apply gypsum or sulphur to reduce alkalinity', detail: 'pH > 7.5 causes nutrient precipitation. Apply agricultural gypsum or elemental sulphur.', tag: 'amendment', tagStyle: { background: 'rgba(255,152,0,.1)', color: '#b06000' } });
    if (ph < 5.5) recs.push({ icon: '🪨', bg: 'rgba(74,124,89,.12)', title: 'Apply agricultural calcitic lime 14 days before planting', detail: 'pH < 5.5 causes aluminium toxicity. Apply calcitic lime at 2–4 t/acre at least 14 days before planting.', tag: 'soil amendment', tagStyle: { background: 'rgba(46,125,50,.1)', color: '#2e7d32' } });
    if (cls === 'Healthy') {
        recs.push({ icon: '✅', bg: 'rgba(46,125,50,.12)', title: 'Maintain current practices', detail: 'Soil in optimal condition. Sustain current management.', tag: 'maintenance', tagStyle: { background: 'rgba(46,125,50,.1)', color: '#2e7d32' } });
        if (s('OC') < 4) recs.push({ icon: '♻️', bg: 'rgba(139,90,43,.12)', title: 'Apply 20 tons FYM/compost for soil health', detail: 'Continue building organic matter reserves.', tag: 'organic', tagStyle: { background: 'rgba(139,90,43,.1)', color: '#5a3010' } });
        return recs;
    }
    if (s('P') <= 2 || s('N') <= 2) recs.push({ icon: '🌱', bg: 'rgba(201,125,42,.12)', title: 'Apply 50 kg NPK or DAP/acre at planting', detail: 'P/N deficiency. Apply DAP (18:46:0) or NPK blend at 50 kg/acre as basal dressing at planting.', tag: 'basal fertilizer', tagStyle: { background: 'rgba(201,125,42,.1)', color: 'var(--earth-amber)' } });
    if (s('N') <= 3) recs.push({ icon: '💧', bg: 'rgba(66,133,244,.1)', title: 'Top-dress with 50 kg CAN/acre', detail: 'Supplement nitrogen during vegetative growth. Apply CAN (26% N) at 50 kg/acre, 4–6 weeks after planting.', tag: 'top-dressing', tagStyle: { background: 'rgba(66,133,244,.1)', color: '#1a56db' } });
    if (s('OC') <= 2) recs.push({ icon: '♻️', bg: 'rgba(139,90,43,.12)', title: 'Apply 20 tons FYM/compost per acre', detail: 'Critical OC deficiency. Incorporate 20 t FYM/compost to rebuild soil biology, structure, and water retention.', tag: 'organic matter', tagStyle: { background: 'rgba(139,90,43,.1)', color: '#5a3010' } });
    if (s('K') <= 2) recs.push({ icon: '⚡', bg: 'rgba(148,103,189,.1)', title: 'Apply MOP or K-rich NPK blend', detail: 'K deficiency. Apply Muriate of Potash (MOP 0:0:60) at 25–50 kg/acre or select K-rich NPK blend at planting.', tag: 'potassium', tagStyle: { background: 'rgba(148,103,189,.1)', color: '#6b3fa0' } });
    if (s('Ca') <= 2) recs.push({ icon: '🪨', bg: 'rgba(74,124,89,.12)', title: 'Apply calcitic lime or gypsum for calcium', detail: 'Ca severely deficient. Apply calcitic lime (if pH also low) or gypsum at 250–500 kg/acre.', tag: 'calcium', tagStyle: { background: 'rgba(46,125,50,.1)', color: '#2e7d32' } });
    if (s('Mg') <= 2) recs.push({ icon: '🌿', bg: 'rgba(100,180,60,.12)', title: 'Apply dolomitic lime or Mg-containing fertilizer', detail: 'Mg deficiency. Apply dolomitic lime at 1–2 t/acre or kieserite at 50 kg/acre.', tag: 'magnesium', tagStyle: { background: 'rgba(255,152,0,.1)', color: '#b06000' } });
    return recs;
}
