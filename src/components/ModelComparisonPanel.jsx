import React from 'react';
import { MD, MODEL_ORDER, TYPE_COLORS } from '../utils/soilLogic';

function MetricBar({ label, val, sub, fill }) {
    const f = Math.max(0, Math.min(1, fill)) * 100;
    return (
        <div className="flex flex-col gap-0.5 py-2 px-3 bg-[var(--color-cream)] rounded-md">
            <div className="text-[.63rem] font-semibold text-[var(--color-text-muted)] uppercase tracking-wide">{label}</div>
            <div className="font-mono text-[.96rem] font-medium text-[var(--color-soil-dark)]">{val}</div>
            <div className="text-[.62rem] text-[var(--color-text-muted)] font-mono">{sub}</div>
            <div className="h-1 rounded-sm bg-[rgba(201,125,42,.15)] mt-1 overflow-hidden">
                <div className="h-full rounded-sm bg-[var(--color-earth-amber)]" style={{ width: `${f}%` }}></div>
            </div>
        </div>
    );
}

export default function ModelComparisonPanel({ active }) {
    if (!active) return null;

    const sortedModels = [...MODEL_ORDER].sort((a, b) => MD[b].shi_cv - MD[a].shi_cv);

    return (
        <div className="animate-fadeUp">
            <div className="font-mono text-[.66rem] tracking-widest uppercase text-[var(--color-earth-amber)] mb-4 flex items-center gap-2 after:content-[''] after:flex-1 after:h-px after:bg-[rgba(201,125,42,.18)]">
                Model Performance Leaderboard
            </div>
            <p className="text-[.82rem] text-[var(--color-text-muted)] mb-4 leading-relaxed">
                All 7 models trained on 1,014 Baringo County soil samples. Input: 7 raw soil parameters. Evaluated with 5-fold cross-validation (shuffled KFold, random_state=42). Two targets: SHI score (regression, range 1–4) and Final Classification as ordinal integer (1=Very Poor → 4=Healthy).
            </p>

            <div className="mb-8 overflow-x-auto">
                <table className="w-full text-[.78rem] mb-6 bg-white rounded-lg overflow-hidden shadow-[0_2px_6px_rgba(26,18,8,.05)]">
                    <thead>
                        <tr>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2.5 px-3 text-left">Rank</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2.5 px-3 text-left">Model</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2.5 px-3 text-left">Type</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2.5 px-3 text-left">SHI CV R²</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2.5 px-3 text-left">± Std</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2.5 px-3 text-left">SHI Test R²</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2.5 px-3 text-left">Ord CV R²</th>
                            <th className="bg-[var(--color-soil-dark)] text-[var(--color-earth-light)] font-mono text-[.63rem] tracking-wide uppercase py-2.5 px-3 text-left">Ord Acc %</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedModels.map((key, i) => {
                            const m = MD[key];
                            const rankClass = i === 0 ? 'bg-[#FFD700] text-[#5d4000]' : i === 1 ? 'bg-[#C0C0C0] text-[#3d3d3d]' : i === 2 ? 'bg-[#CD7F32] text-white' : 'bg-[rgba(201,125,42,.1)] text-[var(--color-earth-amber)]';
                            const bt = m.best_shi ? '🏆 Best SHI' : m.best_ord ? '🏆 Best Class.' : '';

                            return (
                                <tr key={key} className="even:bg-[rgba(245,237,224,.3)] border-b border-[rgba(201,125,42,.07)] last:border-0">
                                    <td className="py-2.5 px-3">
                                        <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full font-mono text-[.72rem] font-semibold ${rankClass}`}>
                                            {i + 1}
                                        </span>
                                    </td>
                                    <td className="py-2.5 px-3">
                                        <strong>{m.label}</strong>
                                        {bt && <span className="bg-[var(--color-green-4)] text-white text-[.6rem] font-mono px-1.5 py-0.5 rounded-[3px] ml-1.5 align-middle">{bt}</span>}
                                    </td>
                                    <td className="py-2.5 px-3 font-mono text-[.72rem]" style={{ color: TYPE_COLORS[m.type] }}>{m.type}</td>
                                    <td className="py-2.5 px-3 font-mono"><strong>{m.shi_cv.toFixed(3)}</strong></td>
                                    <td className="py-2.5 px-3 font-mono">±{m.shi_std.toFixed(3)}</td>
                                    <td className="py-2.5 px-3 font-mono">{m.shi_test.toFixed(3)}</td>
                                    <td className="py-2.5 px-3 font-mono">{m.ord_cv.toFixed(3)}</td>
                                    <td className="py-2.5 px-3 font-mono">{parseFloat(m.acc * 100).toFixed(1)}%</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="font-mono text-[.66rem] tracking-widest uppercase text-[var(--color-earth-amber)] mb-4 flex items-center gap-2 after:content-[''] after:flex-1 after:h-px after:bg-[rgba(201,125,42,.18)]">
                Detailed Model Cards
            </div>

            <div className="flex flex-col gap-4">
                {MODEL_ORDER.map(key => {
                    const m = MD[key];
                    const isBest = m.best_shi || m.best_ord;
                    const btLabel = m.best_shi ? 'Best SHI Model' : m.best_ord ? 'Best Classification Model' : '';

                    return (
                        <div key={key} className={`bg-white rounded-lg p-5 shadow-[0_2px_8px_rgba(26,18,8,.06)] border-[1.5px] ${isBest ? 'border-[var(--color-green-4)]' : 'border-[rgba(201,125,42,.1)]'}`}>
                            <div className="flex items-start justify-between mb-3 gap-3 flex-wrap">
                                <div>
                                    <div className="font-bold text-base text-[var(--color-soil-dark)]">
                                        {m.label}
                                        {isBest && <span className="bg-[var(--color-green-4)] text-white text-[.6rem] font-mono px-1.5 py-0.5 rounded-[3px] ml-1.5 align-middle">{btLabel}</span>}
                                    </div>
                                    <div className="text-[.72rem] text-[var(--color-text-muted)] italic mt-0.5">{m.sub}</div>
                                </div>
                            </div>
                            <div className="grid grid-cols-[repeat(auto-fill,minmax(135px,1fr))] gap-2.5">
                                <MetricBar label="SHI CV R²" val={m.shi_cv.toFixed(3)} sub={`±${m.shi_std.toFixed(3)}`} fill={m.shi_cv} />
                                <MetricBar label="SHI Test R²" val={m.shi_test.toFixed(3)} sub="held-out 20%" fill={m.shi_test} />
                                <MetricBar label="SHI MAE" val={m.shi_mae.toFixed(4)} sub="on 1–4 scale" fill={1 - (m.shi_mae / 0.25)} />
                                <MetricBar label="Ord CV R²" val={m.ord_cv.toFixed(3)} sub={`±${m.ord_std.toFixed(3)}`} fill={m.ord_cv} />
                                <MetricBar label="Accuracy" val={`${(m.acc * 100).toFixed(1)}%`} sub="rounded class" fill={m.acc} />
                                <MetricBar label="Ord MAE" val={m.ord_mae.toFixed(4)} sub="class levels" fill={1 - (m.ord_mae / 0.5)} />
                            </div>
                            <div className="text-[.76rem] text-[var(--color-text-muted)] mt-3 leading-relaxed border-t border-[rgba(201,125,42,.1)] pt-2.5">
                                {m.note}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
