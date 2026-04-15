'use client';

import React from 'react';
import { BudgetRecommendation } from '@/services/analysisService';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface BudgetRecommendationProps {
  recommendation: BudgetRecommendation | null;
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

export const BudgetRecommendationView: React.FC<BudgetRecommendationProps> = ({ recommendation }) => {
  if (!recommendation) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8">
        <p className="text-gray-500">Run an analysis to see budget recommendations</p>
      </div>
    );
  }

  const recommendations = Object.entries(recommendation.recommendations).map(([channel, rec]) => ({
    name: channel.replace(/_/g, ' '),
    current: rec.current_spend,
    recommended: rec.recommended_spend,
    change_pct: rec.change_pct,
  }));

  const currentBudgetData = Object.entries(recommendation.recommendations).map(([channel, rec]) => ({
    name: channel.replace(/_/g, ' '),
    value: rec.current_spend,
  }));

  const recommendedBudgetData = Object.entries(recommendation.recommendations).map(([channel, rec]) => ({
    name: channel.replace(/_/g, ' '),
    value: rec.recommended_spend,
  }));

  return (
    <div className="space-y-8">
      {/* Impact Summary */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg shadow-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-4">Budget Allocation Strategy</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-green-100 text-sm">Expected Conversion Lift</p>
            <p className="text-3xl font-bold">{recommendation.expected_conversion_lift_pct.toFixed(1)}%</p>
          </div>
          <div>
            <p className="text-green-100 text-sm">Expected ROAS Improvement</p>
            <p className="text-3xl font-bold">{recommendation.expected_roas_improvement_pct.toFixed(1)}%</p>
          </div>
          <div>
            <p className="text-green-100 text-sm">Total Budget</p>
            <p className="text-3xl font-bold">${(recommendation.total_budget / 1000).toFixed(1)}K</p>
          </div>
        </div>
      </div>

      {/* Budget Comparison */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Budget: Current vs. Recommended</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={recommendations}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip formatter={(value) => `$${((value as number) / 1000).toFixed(1)}K`} />
            <Legend />
            <Bar dataKey="current" fill="#3B82F6" name="Current Spend" />
            <Bar dataKey="recommended" fill="#10B981" name="Recommended Spend" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pie Charts */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Current Allocation</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={currentBudgetData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${(value / recommendation.total_budget * 100).toFixed(1)}%`} outerRadius={80} fill="#8884d8" dataKey="value">
                {currentBudgetData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `$${(value / 1000).toFixed(1)}K`} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Recommended Allocation</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={recommendedBudgetData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${(value / recommendation.total_budget * 100).toFixed(1)}%`} outerRadius={80} fill="#8884d8" dataKey="value">
                {recommendedBudgetData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `$${(value / 1000).toFixed(1)}K`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Recommendations */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Channel-wise Recommendations</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Channel</th>
                <th className="px-4 py-2 text-right font-semibold text-gray-700">Current Spend</th>
                <th className="px-4 py-2 text-right font-semibold text-gray-700">Recommended</th>
                <th className="px-4 py-2 text-right font-semibold text-gray-700">Change</th>
                <th className="px-4 py-2 text-right font-semibold text-gray-700">% Change</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(recommendation.recommendations).map(([channel, rec]) => (
                <tr key={channel} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-2 text-gray-800 font-medium">{channel.replace(/_/g, ' ')}</td>
                  <td className="px-4 py-2 text-right text-gray-600">${(rec.current_spend / 1000).toFixed(1)}K</td>
                  <td className="px-4 py-2 text-right text-gray-600">${(rec.recommended_spend / 1000).toFixed(1)}K</td>
                  <td className="px-4 py-2 text-right">
                    <span className={rec.change_amount > 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                      {rec.change_amount > 0 ? '+' : ''} ${(rec.change_amount / 1000).toFixed(1)}K
                    </span>
                  </td>
                  <td className="px-4 py-2 text-right">
                    <span className={rec.change_pct > 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                      {rec.change_pct > 0 ? '+' : ''} {rec.change_pct.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
