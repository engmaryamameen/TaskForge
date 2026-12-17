import { apiClient } from './client';
import { normalizeError } from './errors';
import type { ApiResponse } from '@/types';

export interface BillingAvailability { stripe: boolean; safepay: boolean }
export interface BillingPlan { id: string; name: string; priceMonthly: number; maxMembers: number; maxProjects: number }
export interface BillingSubscription { planId: string; status: string; currentPeriodEnd: string | null; cancelAtPeriodEnd: boolean; stripeCustomerId: string | null; stripeSubscriptionId: string | null }

export const billingApi = {
  availability: () => apiClient.get<ApiResponse<BillingAvailability>>('/billing/availability').catch(normalizeError),
  plans: () => apiClient.get<ApiResponse<BillingPlan[]>>('/billing/plans').catch(normalizeError),
  subscription: () => apiClient.get<ApiResponse<BillingSubscription>>('/billing/subscription').catch(normalizeError),
  checkout: (planId: 'pro' | 'enterprise') => apiClient.post<ApiResponse<{ url: string }>>('/billing/checkout-session', { planId }).catch(normalizeError),
  portal: () => apiClient.post<ApiResponse<{ url: string }>>('/billing/portal-session').catch(normalizeError),
};
