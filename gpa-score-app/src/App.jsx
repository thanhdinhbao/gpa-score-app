import React, { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import SemesterGPA from './components/SemesterGPA';
import CumulativeGPA from './components/CumulativeGPA';
import TargetGPA from './components/TargetGPA';
import { Calculator, Target, Layers } from 'lucide-react';
import clsx from 'clsx';

function App() {
  const [activeTab, setActiveTab] = useState('semester');

  return (
    <div className="min-h-screen pt-20 pb-10 px-4 font-sans text-gray-900 dark:text-gray-100">
      <Header />

      <main className="max-w-4xl mx-auto">
        <div className="flex flex-wrap justify-center mb-8 gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl w-fit mx-auto">
          <button
            onClick={() => setActiveTab('semester')}
            className={clsx(
              "px-4 md:px-6 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
              activeTab === 'semester'
                ? "bg-white dark:bg-gray-700 shadow-sm text-indigo-600 dark:text-indigo-400"
                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            )}
          >
            <Calculator size={18} />
            Tính GPA Kỳ
          </button>
          <button
            onClick={() => setActiveTab('cumulative')}
            className={clsx(
              "px-4 md:px-6 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
              activeTab === 'cumulative'
                ? "bg-white dark:bg-gray-700 shadow-sm text-purple-600 dark:text-purple-400"
                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            )}
          >
            <Layers size={18} />
            GPA Tích lũy
          </button>
          <button
            onClick={() => setActiveTab('target')}
            className={clsx(
              "px-4 md:px-6 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
              activeTab === 'target'
                ? "bg-white dark:bg-gray-700 shadow-sm text-emerald-600 dark:text-emerald-400"
                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            )}
          >
            <Target size={18} />
            Target & Ước lượng
          </button>
        </div>

        <div className="space-y-6">
          {activeTab === 'semester' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <SemesterGPA />
            </div>
          )}
          {activeTab === 'cumulative' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CumulativeGPA />
            </div>
          )}
          {activeTab === 'target' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <TargetGPA />
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default App;
