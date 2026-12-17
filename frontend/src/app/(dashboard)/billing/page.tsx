'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { billingApi } from '@/lib/api/billing.api';
import { useCurrentOrgRole } from '@/features/organizations/hooks/useOrganizations';
import { Role } from '@/types';

export default function BillingPage() {
  const params = useSearchParams();
  const role = useCurrentOrgRole();
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState('');
  const availability = useQuery({ queryKey: ['billing', 'availability'], queryFn: () => billingApi.availability().then(r => r.data.data!) });
  const plans = useQuery({ queryKey: ['billing', 'plans'], queryFn: () => billingApi.plans().then(r => r.data.data!) });
  const subscription = useQuery({ queryKey: ['billing', 'subscription'], queryFn: () => billingApi.subscription().then(r => r.data.data!), refetchInterval: params.get('checkout') === 'returned' ? 5000 : false });

  async function begin(planId: 'pro' | 'enterprise') {
    setError(''); setPending(planId);
    try {
      const response = await billingApi.checkout(planId);
      const url = response.data.data?.url;
      if (!url || new URL(url).hostname !== 'checkout.stripe.com') throw new Error('Checkout did not return a valid Stripe URL.');
      window.location.assign(url);
    } catch { setError('Checkout could not start. Please try again later.'); setPending(null); }
  }

  async function manage() {
    setError(''); setPending('portal');
    try {
      const response = await billingApi.portal();
      const url = response.data.data?.url;
      if (!url || new URL(url).hostname !== 'billing.stripe.com') throw new Error('Portal did not return a valid Stripe URL.');
      window.location.assign(url);
    } catch { setError('Billing settings could not open. Please try again later.'); setPending(null); }
  }

  return <div className="mx-auto max-w-5xl space-y-7 pb-12">
    <header className="space-y-2"><p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">Workspace billing</p><h1 className="text-3xl font-semibold tracking-tight text-slate-900">Choose your space to grow.</h1><p className="max-w-xl text-sm leading-6 text-slate-600">Projects and tasks remain yours on every plan. Paid plans expand team capacity and the visible version history.</p></header>
    {params.get('checkout') === 'returned' && <p role="status" className="rounded-xl bg-teal-50 px-5 py-4 text-sm text-teal-900">You returned from checkout. Your plan will update after payment is confirmed. This page checks for the update automatically.</p>}
    {params.get('checkout') === 'canceled' && <p role="status" className="rounded-xl bg-slate-100 px-5 py-4 text-sm text-slate-700">Checkout was canceled. Your current plan is unchanged.</p>}
    {error && <p role="alert" className="rounded-xl bg-red-50 px-5 py-4 text-sm text-red-800">{error}</p>}
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm"><div><p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Current plan</p><p className="mt-1 text-xl font-semibold capitalize text-slate-900">{subscription.isLoading ? 'Checking…' : subscription.data?.planId ?? 'Unavailable'}</p><p className="text-sm text-slate-500">{subscription.data?.planId === 'free' ? 'No payment required' : subscription.data?.status === 'active' ? 'Active subscription' : subscription.data?.status ?? ''}</p></div>{role === Role.ADMIN && subscription.data?.stripeCustomerId && availability.data?.stripe && <button type="button" onClick={manage} disabled={pending !== null} className="min-h-11 rounded-full border border-teal-700 px-5 text-sm font-semibold text-teal-800 transition-colors hover:bg-teal-50 disabled:opacity-50">{pending === 'portal' ? 'Opening…' : 'Manage billing'}</button>}</div>
    {plans.isLoading || availability.isLoading ? <div className="grid gap-4 md:grid-cols-3" aria-label="Loading plans">{[1,2,3].map(n => <div key={n} className="h-72 animate-pulse rounded-2xl bg-slate-100" />)}</div> : plans.isError || availability.isError ? <p role="alert" className="text-sm text-red-700">Billing details are unavailable. Please try again later.</p> : <div className="grid gap-4 md:grid-cols-3">{plans.data?.map(plan => <article key={plan.id} className={`flex flex-col rounded-2xl border p-6 shadow-sm transition-transform duration-200 hover:-translate-y-1 ${plan.id === 'pro' ? 'border-teal-400 bg-[#eef9f6]' : 'border-slate-200 bg-white'}`}><p className="text-xs font-bold uppercase tracking-widest text-teal-800">{plan.name}</p><p className="mt-5 text-4xl font-semibold tracking-tight text-slate-900">${Math.round(plan.priceMonthly / 100)}<span className="ml-1 text-sm font-medium text-slate-600">/ month</span></p><ul className="mt-7 flex-1 space-y-3 text-sm text-slate-700"><li>✓ Up to {plan.maxMembers} members</li><li>✓ Up to {plan.maxProjects} projects</li><li>✓ {plan.id === 'enterprise' ? 'Complete' : plan.id === 'pro' ? '6 months of' : '3 months of'} version history</li></ul><div className="mt-8">{subscription.data?.planId === plan.id ? <span className="inline-flex min-h-11 items-center rounded-full bg-white/70 px-5 text-sm font-semibold text-teal-800">Current plan</span> : plan.id === 'free' ? <span className="text-sm text-slate-500">Included with every workspace</span> : role !== Role.ADMIN ? <span className="text-sm text-slate-500">Ask a workspace admin to change plans.</span> : subscription.data?.stripeSubscriptionId && subscription.data?.status !== 'canceled' ? <span className="text-sm text-slate-500">Use Manage billing to change plans.</span> : !availability.data?.stripe ? <span className="text-sm text-slate-500">Checkout is not configured yet.</span> : <button type="button" onClick={() => begin(plan.id as 'pro' | 'enterprise')} disabled={pending !== null} className="min-h-11 w-full rounded-full bg-teal-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-50">{pending === plan.id ? 'Opening checkout…' : `Choose ${plan.name}`}</button>}</div></article>)}</div>}
    <p className="text-xs leading-5 text-slate-500">Payments are handled by Stripe when enabled. Safepay checkout is not available yet. Plan changes take effect only after a verified payment event.</p>
  </div>;
}
