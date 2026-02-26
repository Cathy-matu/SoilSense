import React, { useState } from 'react';
import Header from './components/Header';
import AnalysePanel from './components/AnalysePanel';
import ModelComparisonPanel from './components/ModelComparisonPanel';

function App() {
  const [activeTab, setActiveTab] = useState('analyse');

  return (
    <div className="max-w-[980px] mx-auto px-6 pb-20 relative z-10 w-full min-h-screen">
      <Header activeTab={activeTab} onTabSwitch={setActiveTab} />

      <main>
        <AnalysePanel active={activeTab === 'analyse'} />
        <ModelComparisonPanel active={activeTab === 'models'} />
      </main>
    </div>
  );
}

export default App;
