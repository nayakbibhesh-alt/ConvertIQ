'use client';

import React, { useState, useEffect } from 'react';
import { AnalysisForm } from '@/components/AnalysisForm';
import { Visualizations } from '@/components/Visualizations';
import { BudgetRecommendationView } from '@/components/BudgetRecommendationView';
import { AttributionResults, BudgetRecommendation } from '@/services/analysisService';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'config' | 'results' | 'budget'>('config');
  const [analysisResults, setAnalysisResults] = useState<{
    last_touch?: AttributionResults;
    first_touch?: AttributionResults;
    linear?: AttributionResults;
  } | null>(null);
  const [budgetRecommendation, setBudgetRecommendation] = useState<BudgetRecommendation | null>(null);
  const [selectedModel, setSelectedModel] = useState<'last_touch' | 'first_touch' | 'linear'>('linear');

  // Load results from localStorage on mount
  useEffect(() => {
    const savedResults = localStorage.getItem('analysisResults');
    const savedRecommendation = localStorage.getItem('budgetRecommendation');
    
    if (savedResults) {
      setAnalysisResults(JSON.parse(savedResults));
      setActiveTab('results');
    }
    if (savedRecommendation) {
      setBudgetRecommendation(JSON.parse(savedRecommendation));
    }
  }, []);

  const handleAnalysisStart = () => {
    // Could show loading state here
  };

  const handleAnalysisComplete = () => {
    const savedResults = localStorage.getItem('analysisResults');
    const savedRecommendation = localStorage.getItem('budgetRecommendation');
    
    if (savedResults) {
      setAnalysisResults(JSON.parse(savedResults));
    }
    if (savedRecommendation) {
      setBudgetRecommendation(JSON.parse(savedRecommendation));
    }
    setActiveTab('results');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h1 className="text-4xl font-bold">ConvertIQ</h1>
          <p className="text-blue-100 mt-2">
            Multi-Touch Marketing Attribution & Budget Optimization
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b">
          <button
            onClick={() => setActiveTab('config')}
            className={`px-6 py-3 font-semibold border-b-2 transition ${
              activeTab === 'config'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            Configuration
          </button>
          <button
            onClick={() => setActiveTab('results')}
            disabled={!analysisResults}
            className={`px-6 py-3 font-semibold border-b-2 transition ${
              activeTab === 'results'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800 disabled:text-gray-400'
            }`}
          >
            Analysis Results
          </button>
          <button
            onClick={() => setActiveTab('budget')}
            disabled={!budgetRecommendation}
            className={`px-6 py-3 font-semibold border-b-2 transition ${
              activeTab === 'budget'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800 disabled:text-gray-400'
            }`}
          >
            Budget Strategy
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'config' && (
          <AnalysisForm
            onAnalysisStart={handleAnalysisStart}
            onAnalysisComplete={handleAnalysisComplete}
          />
        )}

        {activeTab === 'results' && (
          <div>
            {/* Model Selector */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">Select Attribution Model</h3>
              <div className="flex gap-4">
                {(['last_touch', 'first_touch', 'linear'] as const).map((model) => (
                  <button
                    key={model}
                    onClick={() => setSelectedModel(model)}
                    className={`px-6 py-2 rounded-lg font-medium transition ${
                      selectedModel === model
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                    }`}
                  >
                    {model === 'last_touch'
                      ? 'Last-Touch'
                      : model === 'first_touch'
                      ? 'First-Touch'
                      : 'Linear'}
                  </button>
                ))}
              </div>
            </div>

            <Visualizations results={analysisResults} selectedModel={selectedModel} />
          </div>
        )}

        {activeTab === 'budget' && (
          <BudgetRecommendationView recommendation={budgetRecommendation} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-400 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-8 text-center">
          <p>
            &copy; 2024 ConvertIQ. Built with FastAPI, Next.js, and React.
          </p>
        </div>
      </footer>
    </div>
  );
}
