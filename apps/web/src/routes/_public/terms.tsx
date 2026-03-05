import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_public/terms')({
  component: TermsPage,
});

function TermsPage() {
  return (
    <section className="py-24">
      <div className="container mx-auto max-w-3xl px-4">
        <h1 className="text-3xl font-bold">Terms of Service</h1>
        <p className="mt-4 text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>

        <div className="mt-8 space-y-8 text-sm text-muted-foreground">
          <div>
            <h2 className="text-lg font-semibold text-foreground">1. Acceptance of Terms</h2>
            <p className="mt-2">
              By accessing or using Open SaaS Kit, you agree to be bound by these terms.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground">2. Account Responsibilities</h2>
            <p className="mt-2">
              You are responsible for maintaining the security of your account credentials
              and for all activities under your account.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground">3. Acceptable Use</h2>
            <p className="mt-2">
              You agree not to misuse the service, attempt unauthorized access,
              or use the service for illegal purposes.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground">4. Billing & Refunds</h2>
            <p className="mt-2">
              Paid plans are billed monthly. Upgrades are prorated. Downgrades take effect
              at the end of the current billing period. No refunds for partial months.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground">5. Termination</h2>
            <p className="mt-2">
              Either party may terminate the agreement at any time. Upon termination,
              your data will be handled according to our Privacy Policy.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground">6. License</h2>
            <p className="mt-2">
              Open SaaS Kit is open source software released under the MIT License.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
