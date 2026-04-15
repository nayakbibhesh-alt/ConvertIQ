import { create } from 'zustand';
import { AttributionResults, BudgetRecommendation } from '@/services/analysisService';

interface AnalysisState {
  // Configuration
  numUsers: number;
  channels: string[];
  randomSeed: number;
  
  // Results
  analysisResults: {
    last_touch?: AttributionResults;
    first_touch?: AttributionResults;
    linear?: AttributionResults;
  } | null;
  budgetRecommendation: BudgetRecommendation | null;
  
  // UI State
  isLoading: boolean;
  error: string | null;
  activeTab: 'config' | 'results' | 'budget';
  selectedModel: 'last_touch' | 'first_touch' | 'linear';
  
  // Actions
  setNumUsers: (num: number) => void;
  setChannels: (channels: string[]) => void;
  setRandomSeed: (seed: number) => void;
  setAnalysisResults: (results: any) => void;
  setBudgetRecommendation: (recommendation: BudgetRecommendation) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setActiveTab: (tab: 'config' | 'results' | 'budget') => void;
  setSelectedModel: (model: 'last_touch' | 'first_touch' | 'linear') => void;
  reset: () => void;
}

const initialState = {
  numUsers: 5000,
  channels: ['influencer_marketing', 'paid_search', 'email', 'social_media'],
  randomSeed: 42,
  analysisResults: null,
  budgetRecommendation: null,
  isLoading: false,
  error: null,
  activeTab: 'config' as const,
  selectedModel: 'linear' as const,
};

export const useAnalysisStore = create<AnalysisState>((set) => ({
  ...initialState,
  
  setNumUsers: (num) => set({ numUsers: num }),
  setChannels: (channels) => set({ channels }),
  setRandomSeed: (seed) => set({ randomSeed: seed }),
  setAnalysisResults: (results) => set({ analysisResults: results }),
  setBudgetRecommendation: (recommendation) => set({ budgetRecommendation: recommendation }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setSelectedModel: (model) => set({ selectedModel: model }),
  reset: () => set(initialState),
}));
