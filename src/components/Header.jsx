import React from 'react';

export default function Header({ activeTab, onTabSwitch }) {
    return (
        <header className="pt-11 pb-9 border-b border-[rgba(201,125,42,.2)] mb-11 flex items-end justify-between gap-4 flex-wrap">
            <div className="logo-block">
                <h1 className="font-serif text-[clamp(2rem,5vw,3rem)] text-[var(--color-soil-dark)] tracking-tighter leading-none m-0">
                    Soil<span className="text-[var(--color-earth-amber)] italic">Sense</span>
                    <span className="bg-[var(--color-earth-amber)] text-white font-mono text-[.65rem] px-2 py-[3px] rounded-[3px] tracking-wider ml-2 align-middle inline-block leading-normal">v2</span>
                </h1>
                <p className="mt-1.5 text-[.78rem] text-[var(--color-text-muted)] tracking-widest uppercase font-medium">
                    Baringo County · Soil Health & Fertilizer Advisor
                </p>
            </div>
            <div className="flex gap-1 bg-[rgba(26,18,8,.06)] rounded-lg p-1">
                <button
                    className={`px-4 py-1.5 rounded-md text-[.8rem] font-semibold cursor-pointer transition-all duration-200 border-none outline-none ${activeTab === 'analyse' ? 'bg-[var(--color-soil-dark)] text-[var(--color-earth-light)]' : 'bg-transparent text-[var(--color-text-muted)]'}`}
                    onClick={() => onTabSwitch('analyse')}
                >
                    Analyse Soil
                </button>
                <button
                    className={`px-4 py-1.5 rounded-md text-[.8rem] font-semibold cursor-pointer transition-all duration-200 border-none outline-none ${activeTab === 'models' ? 'bg-[var(--color-soil-dark)] text-[var(--color-earth-light)]' : 'bg-transparent text-[var(--color-text-muted)]'}`}
                    onClick={() => onTabSwitch('models')}
                >
                    Model Comparison
                </button>
            </div>
        </header>
    );
}
