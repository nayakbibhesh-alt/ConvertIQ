'use client';

import React, { useEffect, useState } from 'react';
import { analysisService } from '@/services/analysisService';
import toast from 'react-hot-toast';

interface AnalysisFormProps {
  onAnalysisStart: () => void;
  onAnalysisComplete: () => void;
}

export const AnalysisForm: React.FC<AnalysisFormProps> = ({
  onAnalysisStart,
  onAnalysisComplete,
}) => {
  const [numUsers, setNumUsers] = useState(5000);
  const [randomSeed, setRandomSeed] = useState(42);
  const [channels, setChannels] = useState<string[]>([
    'influencer_marketing',
    'paid_search',
    'email',
    'social_media',
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [availableChannels, setAvailableChannels] = useState<string[]>([]);

  useEffect(() => {
    const loadChannels = async () => {
      try {
        const data = await analysisService.getAvailableChannels();
        setAvailableChannels(data);
      } catch (error) {
        toast.error('Failed to load channels');
      }
    };
    loadChannels();
  }, []);

  const handleRunAnalysis = async () => {
    if (channels.length === 0) {
      toast.error('Select at least one channel');
      return;
    }

    setIsLoading(true);
    onAnalysisStart();

    try {
      toast.loading('Running analysis...');
      
      const results = await analysisService.runAnalysis({
        num_users: numUsers,
        channels,
        random_seed: randomSeed,
      });

      const recommendation = await analysisService.getBudgetRecommendation({
        num_users: numUsers,
        channels,
        random_seed: randomSeed,
      });

      // Store results in localStorage
      localStorage.setItem('analysisResults', JSON.stringify(results));
      localStorage.setItem('budgetRecommendation', JSON.stringify(recommendation));

      toast.dismiss();
      toast.success('Analysis complete!');
      onAnalysisComplete();
    } catch (error: any) {
      toast.dismiss();
      const errorMsg = error.response?.data?.detail || 'Analysis failed';
      toast.error(errorMsg);
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChannelChange = (channel: string) => {
    setChannels((prev) =>
      prev.includes(channel)
        ? prev.filter((ch) => ch !== channel)
        : [...prev, channel]
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Analysis Configuration</h2>

      {/* Number of Users */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Number of Users: {numUsers.toLocaleString()}
        </label>
        <input
          type="range"
          min="100"
          max="100000"
          step="100"
          value={numUsers}
          onChange={(e) => setNumUsers(Number(e.target.value))}
          disabled={isLoading}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>100</span>
          <span>100,000</span>
        </div>
      </div>

      {/* Channels Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Select Channels
        </label>
        <div className="grid grid-cols-2 gap-4">
          {availableChannels.map((channel) => (
            <label key={channel} className="flex items-center">
              <input
                type="checkbox"
                checked={channels.includes(channel)}
                onChange={() => handleChannelChange(channel)}
                disabled={isLoading}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="ml-2 text-sm text-gray-700 capitalize">
                {channel.replace(/_/g, ' ')}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Random Seed */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Random Seed (for reproducibility)
        </label>
        <input
          type="number"
          value={randomSeed}
          onChange={(e) => setRandomSeed(Number(e.target.value))}
          disabled={isLoading}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Run Analysis Button */}
      <button
        onClick={handleRunAnalysis}
        disabled={isLoading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition"
      >
        {isLoading ? 'Running Analysis...' : 'Run Analysis'}
      </button>
    </div>
  );
};
