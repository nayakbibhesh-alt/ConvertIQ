'use client';

import React from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AttributionResults } from '@/services/analysisService';

interface VisualizationProps {
  results: {
    last_touch?: AttributionResults;
    first_touch?: AttributionResults;
    linear?: AttributionResults;
  } | null;
  selectedModel: 'last_touch' | 'first_touch' | 'linear';
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

export const Visualizations: React.FC<VisualizationProps> = ({ results, selectedModel }) => {
  if (!results || !results[selectedModel as keyof typeof results]) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8">
        <p className="text-gray-500">Run an analysis to see visualizations</p>
      </div>
    );
  }

  const modelResults = results[selectedModel as keyof typeof results]!;
  
  // Prepare data for charts
  const chartData = Object.entries(modelResults.channel_metrics).map(([channel, metrics]) => ({
    name: channel.replace(/_/g, ' '),
    conversions: metrics.conversions,
    spend: metrics.spend / 1000, // Convert to thousands for readability
    roas: (metrics.roas * 1000).toFixed(2), // Scale for visibility
    cpa: metrics.cpa || 0,
  }));

  const pieData = chartData.map(d => ({
    name: d.name,
    value: d.conversions,
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">
          {selectedModel === 'last_touch' 
            ? 'Last-Touch Attribution' 
            : selectedModel === 'first_touch' 
            ? 'First-Touch Attribution' 
            : 'Linear Attribution'}
        </h2>
        <div className="grid grid-cols-3 gap-4 mt-4">
          <div>
            <p className="text-blue-100 text-sm">Total Conversions</p>
            <p className="text-2xl font-bold">{modelResults.total_conversions.toFixed(0)}</p>
          </div>
          <div>
            <p className="text-blue-100 text-sm">Total Spend</p>
            <p className="text-2xl font-bold">${(modelResults.total_spend / 1000).toFixed(1)}K</p>
          </div>
          <div>
            <p className="text-blue-100 text-sm">Portfolio ROAS</p>
            <p className="text-2xl font-bold">{modelResults.portfolio_roas.toFixed(4)}</p>
          </div>
        </div>
      </div>

      {/* Conversions by Channel */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Conversions by Channel</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip />
            <Bar dataKey="conversions" fill="#3B82F6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ROAS Comparison */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Return on Ad Spend (ROAS)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="roas" stroke="#10B981" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Spend vs Conversions */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Spend vs Conversions</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Bar yAxisId="left" dataKey="spend" fill="#3B82F6" name="Spend ($K)" />
            <Bar yAxisId="right" dataKey="conversions" fill="#10B981" name="Conversions" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Conversion Distribution Pie Chart */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Conversion Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie data={pieData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value.toFixed(0)}`} outerRadius={100} fill="#8884d8" dataKey="value">
              {pieData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed Metrics Table */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Channel Details</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Channel</th>
                <th className="px-4 py-2 text-right font-semibold text-gray-700">Conversions</th>
                <th className="px-4 py-2 text-right font-semibold text-gray-700">Spend</th>
                <th className="px-4 py-2 text-right font-semibold text-gray-700">CPA</th>
                <th className="px-4 py-2 text-right font-semibold text-gray-700">ROAS</th>
              </tr>
            </thead>
            <tbody>
              {chartData.map((row) => (
                <tr key={row.name} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-2 text-gray-800">{row.name}</td>
                  <td className="px-4 py-2 text-right text-gray-600">{row.conversions.toFixed(0)}</td>
                  <td className="px-4 py-2 text-right text-gray-600">${(row.spend).toFixed(1)}K</td>
                  <td className="px-4 py-2 text-right text-gray-600">${row.cpa.toFixed(2)}</td>
                  <td className="px-4 py-2 text-right font-semibold text-blue-600">{row.roas}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
