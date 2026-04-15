"""
Core attribution modeling logic for multi-touch marketing analysis
"""

import numpy as np
import pandas as pd
from collections import defaultdict
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass


@dataclass
class ChannelCharacteristics:
    """Configuration for channel behavior"""
    name: str
    conversion_probability: float
    average_spend: float


class AttributionEngine:
    """Core engine for multi-touch attribution modeling"""

    def __init__(self, channels: List[str], channel_config: Optional[Dict[str, dict]] = None):
        """
        Initialize attribution engine
        
        Args:
            channels: List of channel names
            channel_config: Optional dict with channel configurations
                           {channel_name: {'conv_prob': float, 'avg_spend': float}}
        """
        self.channels = channels
        self.channel_config = channel_config or self._default_config()

    def _default_config(self) -> Dict[str, dict]:
        """Default channel configuration"""
        return {
            'influencer_marketing': {'conv_prob': 0.25, 'avg_spend': 50},
            'paid_search': {'conv_prob': 0.20, 'avg_spend': 30},
            'email': {'conv_prob': 0.15, 'avg_spend': 5},
            'social_media': {'conv_prob': 0.18, 'avg_spend': 15}
        }

    def generate_synthetic_data(
        self, 
        num_users: int = 5000,
        random_seed: int = 42
    ) -> pd.DataFrame:
        """
        Generate synthetic multi-touch attribution dataset
        
        Args:
            num_users: Number of users to generate
            random_seed: Random seed for reproducibility
            
        Returns:
            DataFrame with user journeys and conversion data
        """
        np.random.seed(random_seed)
        
        journey_data = []
        base_conv_prob = 0.25
        
        for user_id in range(num_users):
            # Generate journey
            num_touchpoints = np.random.randint(1, 6)
            touchpoints = [np.random.choice(self.channels) for _ in range(num_touchpoints)]
            
            # Conversion
            is_converted = np.random.rand() < base_conv_prob
            
            # Channel-wise spend
            channel_spend = {}
            total_spend = 0
            
            for channel in self.channels:
                channel_count = touchpoints.count(channel)
                if channel_count > 0:
                    spend = channel_count * np.random.normal(
                        self.channel_config[channel]['avg_spend'],
                        self.channel_config[channel]['avg_spend'] * 0.3
                    )
                    channel_spend[channel] = max(spend, 1)
                    total_spend += channel_spend[channel]
                else:
                    channel_spend[channel] = 0
            
            journey_data.append({
                'user_id': user_id,
                'touchpoints': touchpoints,
                'num_touchpoints': num_touchpoints,
                'converted': is_converted,
                'total_spend': total_spend,
                **{f"{channel}_spend": channel_spend.get(channel, 0) for channel in self.channels}
            })
        
        return pd.DataFrame(journey_data)

    def last_touch_attribution(self, df: pd.DataFrame) -> Tuple[Dict, Dict]:
        """
        Apply last-touch attribution model
        
        Args:
            df: DataFrame with user journeys
            
        Returns:
            Tuple of (conversions_dict, spend_dict)
        """
        channel_conversions = defaultdict(int)
        channel_spend = {channel: 0 for channel in self.channels}
        
        for _, row in df.iterrows():
            if row['converted'] and len(row['touchpoints']) > 0:
                last_channel = row['touchpoints'][-1]
                channel_conversions[last_channel] += 1
            
            for channel in self.channels:
                channel_spend[channel] += row[f'{channel}_spend']
        
        return dict(channel_conversions), channel_spend

    def first_touch_attribution(self, df: pd.DataFrame) -> Tuple[Dict, Dict]:
        """
        Apply first-touch attribution model
        
        Args:
            df: DataFrame with user journeys
            
        Returns:
            Tuple of (conversions_dict, spend_dict)
        """
        channel_conversions = defaultdict(int)
        channel_spend = {channel: 0 for channel in self.channels}
        
        for _, row in df.iterrows():
            if row['converted'] and len(row['touchpoints']) > 0:
                first_channel = row['touchpoints'][0]
                channel_conversions[first_channel] += 1
            
            for channel in self.channels:
                channel_spend[channel] += row[f'{channel}_spend']
        
        return dict(channel_conversions), channel_spend

    def linear_attribution(self, df: pd.DataFrame) -> Tuple[Dict, Dict]:
        """
        Apply linear attribution model
        
        Args:
            df: DataFrame with user journeys
            
        Returns:
            Tuple of (conversions_dict, spend_dict)
        """
        channel_conversions = defaultdict(float)
        channel_spend = {channel: 0 for channel in self.channels}
        
        for _, row in df.iterrows():
            if row['converted'] and len(row['touchpoints']) > 0:
                num_touchpoints = len(row['touchpoints'])
                credit_per_channel = 1.0 / num_touchpoints
                
                for channel in set(row['touchpoints']):
                    channel_conversions[channel] += credit_per_channel
            
            for channel in self.channels:
                channel_spend[channel] += row[f'{channel}_spend']
        
        return dict(channel_conversions), channel_spend

    def calculate_metrics(
        self, 
        conversions: Dict[str, float], 
        spend: Dict[str, float]
    ) -> Dict[str, Dict[str, float]]:
        """
        Calculate CPA and ROAS for each channel
        
        Args:
            conversions: Dict of conversions by channel
            spend: Dict of spend by channel
            
        Returns:
            Dict with metrics (conversions, spend, CPA, ROAS) for each channel
        """
        metrics = {}
        
        for channel in self.channels:
            conv = conversions.get(channel, 0)
            channel_spend = spend.get(channel, 0)
            
            # CPA: Cost per Acquisition
            cpa = channel_spend / conv if conv > 0 else float('inf')
            
            # ROAS: Return on Ad Spend (assuming $1 revenue per conversion)
            roas = conv / channel_spend if channel_spend > 0 else 0
            
            metrics[channel] = {
                'conversions': conv,
                'spend': channel_spend,
                'cpa': cpa,
                'roas': roas
            }
        
        return metrics

    def analyze_all_models(self, df: pd.DataFrame) -> Dict[str, Dict]:
        """
        Run all three attribution models and calculate metrics
        
        Args:
            df: DataFrame with user journeys
            
        Returns:
            Dict with results for each model
        """
        results = {}
        
        # Last-touch
        lt_conv, lt_spend = self.last_touch_attribution(df)
        results['last_touch'] = {
            'conversions': lt_conv,
            'spend': lt_spend,
            'metrics': self.calculate_metrics(lt_conv, lt_spend)
        }
        
        # First-touch
        ft_conv, ft_spend = self.first_touch_attribution(df)
        results['first_touch'] = {
            'conversions': ft_conv,
            'spend': ft_spend,
            'metrics': self.calculate_metrics(ft_conv, ft_spend)
        }
        
        # Linear
        lin_conv, lin_spend = self.linear_attribution(df)
        results['linear'] = {
            'conversions': lin_conv,
            'spend': lin_spend,
            'metrics': self.calculate_metrics(lin_conv, lin_spend)
        }
        
        return results

    def recommend_allocation(
        self, 
        metrics: Dict[str, Dict[str, float]],
        total_budget: float
    ) -> Dict[str, Dict]:
        """
        Recommend budget allocation based on ROAS
        
        Args:
            metrics: Channel metrics from calculate_metrics
            total_budget: Total budget to allocate
            
        Returns:
            Dict with allocation recommendations
        """
        roas_values = {channel: metrics[channel]['roas'] for channel in self.channels}
        total_roas = sum(roas_values.values())
        
        recommendations = {}
        current_spend = {channel: metrics[channel]['spend'] for channel in self.channels}
        current_total = sum(current_spend.values())
        
        for channel in self.channels:
            # Allocate based on ROAS proportion
            allocation_pct = (roas_values[channel] / total_roas) * 100
            recommended_spend = (allocation_pct / 100) * total_budget
            
            current_pct = (current_spend[channel] / current_total) * 100 if current_total > 0 else 0
            change_pct = allocation_pct - current_pct
            change_amount = recommended_spend - current_spend[channel]
            
            recommendations[channel] = {
                'current_spend': current_spend[channel],
                'current_pct': current_pct,
                'recommended_spend': recommended_spend,
                'recommended_pct': allocation_pct,
                'change_amount': change_amount,
                'change_pct': change_pct
            }
        
        return recommendations
