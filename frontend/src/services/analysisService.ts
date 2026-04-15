import axios, { AxiosInstance } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add error interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export interface DatasetInfo {
  num_users: number;
  total_conversions: number;
  conversion_rate: number;
  total_spend: number;
  average_spend_per_user: number;
  average_touchpoints: number;
}

export interface ChannelMetrics {
  conversions: number;
  spend: number;
  cpa?: number;
  roas: number;
}

export interface AttributionResults {
  model_type: string;
  channels: string[];
  channel_metrics: Record<string, ChannelMetrics>;
  total_conversions: number;
  total_spend: number;
  portfolio_roas: number;
}

export interface BudgetAllocationRecommendation {
  channel: string;
  current_spend: number;
  current_pct: number;
  recommended_spend: number;
  recommended_pct: number;
  change_amount: number;
  change_pct: number;
}

export interface BudgetRecommendation {
  total_budget: number;
  recommendations: Record<string, BudgetAllocationRecommendation>;
  expected_conversion_lift_pct: number;
  expected_roas_improvement_pct: number;
}

export const analysisService = {
  generateDataset: async (params: {
    num_users: number;
    channels: string[];
    random_seed: number;
  }): Promise<DatasetInfo> => {
    const response = await apiClient.post('/analysis/generate-dataset', params);
    return response.data;
  },

  runAnalysis: async (params: {
    num_users: number;
    channels: string[];
    random_seed: number;
  }): Promise<{
    last_touch: AttributionResults;
    first_touch: AttributionResults;
    linear: AttributionResults;
  }> => {
    const response = await apiClient.post('/analysis/analyze', params);
    return response.data;
  },

  getBudgetRecommendation: async (params: {
    num_users: number;
    channels: string[];
    random_seed: number;
  }): Promise<BudgetRecommendation> => {
    const response = await apiClient.post('/analysis/budget-recommendation', params);
    return response.data;
  },

  getAvailableChannels: async (): Promise<string[]> => {
    const response = await apiClient.get('/analysis/channels');
    return response.data.channels;
  },

  getAvailableModels: async (): Promise<any[]> => {
    const response = await apiClient.get('/analysis/models');
    return response.data.models;
  },

  healthCheck: async (): Promise<any> => {
    const response = await apiClient.get('/health');
    return response.data;
  },
};

export default apiClient;
