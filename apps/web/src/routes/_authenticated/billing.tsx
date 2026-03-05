import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { PLAN_PRICING } from '@opensaas/shared';
import { trpc } from '../../lib/trpc';

export const Route = createFileRoute('/_authenticated/billing')({
  component: BillingPage,
});

function BillingPage() {
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const utils = trpc.useUtils();
  const subQuery = trpc.billing.subscription.useQuery();
  const invoicesQuery = trpc.billing.invoices.useQuery();

  const subscribeMutation = trpc.billing.subscribe.useMutation({
    onSuccess: () => {
      utils.billing.subscription.invalidate();
      setMessage({ type: 'success', text: 'Subscription updated successfully!' });
    },
    onError: (err) => {
      setMessage({ type: 'error', text: err.message || 'Failed to subscribe. Please try again.' });
    },
  });

  const cancelMutation = trpc.billing.cancel.useMutation({
    onSuccess: () => {
      utils.billing.subscription.invalidate();
      setShowCancelConfirm(false);
      setMessage({ type: 'success', text: 'Subscription cancelled successfully.' });
    },
    onError: (err) => {
      setShowCancelConfirm(false);
      setMessage({ type: 'error', text: err.message || 'Failed to cancel subscription. Please try again.' });
    },
  });

  const currentPlan = subQuery.data?.plan ?? 'free';
  const hasSubscription = !!subQuery.data && !subQuery.error;

  const handleSubscribe = (plan: 'pro' | 'enterprise') => {
    setMessage(null);
    subscribeMutation.mutate({ plan });
  };

  const handleCancel = () => {
    setMessage(null);
    cancelMutation.mutate();
  };

  return (
    <>
      <h1 className="text-2xl font-bold">Billing</h1>

      <div className="mt-8 space-y-8">
        {/* Status Message */}
        {message && (
          <div
            className={`rounded-md border p-3 text-sm ${
              message.type === 'success'
                ? 'border-green-200 bg-green-50 text-green-700'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Current Plan */}
        <section className="rounded-lg border p-6">
          <h2 className="text-lg font-semibold">Current Plan</h2>
          {subQuery.isLoading && <p className="mt-2 text-sm text-muted-foreground">Loading...</p>}
          {subQuery.data && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold capitalize">{subQuery.data.plan}</span>
                <span className={`rounded-full px-2 py-1 text-xs ${
                  subQuery.data.status === 'active'
                    ? 'bg-green-100 text-green-700'
                    : subQuery.data.status === 'past_due'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {subQuery.data.status}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Current period: {new Date(subQuery.data.currentPeriodStart).toLocaleDateString()}{' '}
                - {new Date(subQuery.data.currentPeriodEnd).toLocaleDateString()}
              </p>
            </div>
          )}
          {subQuery.error && (
            <p className="mt-2 text-sm text-muted-foreground">Free plan (no subscription)</p>
          )}
        </section>

        {/* Plan Cards */}
        <section className="rounded-lg border p-6">
          <h2 className="text-lg font-semibold">Plans</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {PLAN_PRICING.map((plan) => {
              const isCurrent =
                (plan.key === 'free' && !hasSubscription) ||
                (hasSubscription && plan.key === currentPlan);
              const canUpgrade =
                !isCurrent &&
                plan.key !== 'free' &&
                (
                  !hasSubscription ||
                  (currentPlan === 'pro' && plan.key === 'enterprise')
                );

              return (
                <div
                  key={plan.key}
                  className={`rounded-lg border p-5 ${
                    isCurrent ? 'border-primary bg-primary/5' : ''
                  }`}
                >
                  <h3 className="text-base font-semibold">{plan.name}</h3>
                  <p className="mt-1 text-2xl font-bold">
                    {plan.price === 0 ? 'Free' : `$${plan.price}/mo`}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
                  <div className="mt-4">
                    {isCurrent ? (
                      <span className="inline-flex h-9 items-center justify-center rounded-md border bg-muted px-4 text-sm font-medium text-muted-foreground">
                        Current Plan
                      </span>
                    ) : canUpgrade ? (
                      <button
                        onClick={() => handleSubscribe(plan.key as 'pro' | 'enterprise')}
                        disabled={subscribeMutation.isPending}
                        className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
                      >
                        {subscribeMutation.isPending ? 'Processing...' : 'Upgrade'}
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Cancel Subscription */}
        {hasSubscription && (
          <section className="rounded-lg border border-destructive/50 p-6">
            <h2 className="text-lg font-semibold text-destructive">Cancel Subscription</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Cancel your current subscription. You will retain access until the end of the current billing period.
            </p>
            {!showCancelConfirm ? (
              <button
                onClick={() => setShowCancelConfirm(true)}
                className="mt-4 inline-flex h-9 items-center justify-center rounded-md border border-destructive px-4 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
              >
                Cancel Subscription
              </button>
            ) : (
              <div className="mt-4 flex items-center gap-3">
                <p className="text-sm font-medium text-destructive">Are you sure?</p>
                <button
                  onClick={handleCancel}
                  disabled={cancelMutation.isPending}
                  className="inline-flex h-9 items-center justify-center rounded-md bg-destructive px-4 text-sm font-medium text-destructive-foreground shadow-sm hover:bg-destructive/90 transition-colors disabled:opacity-50"
                >
                  {cancelMutation.isPending ? 'Cancelling...' : 'Yes, Cancel'}
                </button>
                <button
                  onClick={() => setShowCancelConfirm(false)}
                  className="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium shadow-sm hover:bg-accent transition-colors"
                >
                  Keep Plan
                </button>
              </div>
            )}
          </section>
        )}

        {/* Invoices */}
        <section className="rounded-lg border p-6">
          <h2 className="text-lg font-semibold">Invoices</h2>
          <div className="mt-4 space-y-2">
            {invoicesQuery.data?.map((invoice: any) => (
              <div key={invoice.id} className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <p className="text-sm font-medium">
                    ${(invoice.amountCents / 100).toFixed(2)} {invoice.currency.toUpperCase()}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(invoice.periodStart).toLocaleDateString()} -{' '}
                    {new Date(invoice.periodEnd).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${
                    invoice.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {invoice.status}
                  </span>
                  {invoice.hostedInvoiceUrl && (
                    <a
                      href={invoice.hostedInvoiceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline"
                    >
                      View
                    </a>
                  )}
                </div>
              </div>
            ))}
            {invoicesQuery.data?.length === 0 && (
              <p className="text-sm text-muted-foreground">No invoices yet.</p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
