import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { trpc } from '../../lib/trpc';

export const Route = createFileRoute('/_authenticated/onboarding')({
  component: OnboardingWizard,
});

type Step = 'verify-email' | 'create-org' | 'create-project' | 'done';

interface OrgFormValues {
  name: string;
}

interface ProjectFormValues {
  name: string;
  description?: string;
}

function OnboardingWizard() {
  const [step, setStep] = useState<Step>('verify-email');
  const navigate = useNavigate();

  const requestEmailVerification = trpc.auth.requestEmailVerification.useMutation();

  const createOrg = trpc.organization.create.useMutation({
    onSuccess: () => {
      setStep('create-project');
    },
  });

  const createProject = trpc.project.create.useMutation({
    onSuccess: () => {
      navigate({ to: '/dashboard' });
    },
  });

  const orgForm = useForm<OrgFormValues>({
    defaultValues: { name: '' },
  });

  const projectForm = useForm<ProjectFormValues>({
    defaultValues: { name: '', description: '' },
  });

  const onCreateOrg = orgForm.handleSubmit((data) => {
    createOrg.mutate({ name: data.name });
  });

  const onCreateProject = projectForm.handleSubmit((data) => {
    createProject.mutate({
      name: data.name,
      ...(data.description ? { description: data.description } : {}),
    });
  });

  return (
    <div className="mx-auto max-w-lg py-12">
      <h1 className="text-2xl font-bold text-center">Welcome to Open SaaS Kit</h1>
      <p className="mt-2 text-center text-muted-foreground">
        Let&apos;s get you set up in a few steps.
      </p>

      {/* Progress */}
      <div className="mt-8 flex justify-center gap-2">
        {(['verify-email', 'create-org', 'create-project'] as const).map((s, i) => (
          <div
            key={s}
            className={`h-2 w-16 rounded-full ${
              ['verify-email', 'create-org', 'create-project'].indexOf(step) >= i
                ? 'bg-primary'
                : 'bg-muted'
            }`}
          />
        ))}
      </div>

      <div className="mt-8 rounded-lg border p-6">
        {step === 'verify-email' && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Step 1: Verify your email</h2>
            <p className="text-sm text-muted-foreground">
              We&apos;ve sent a verification email to your inbox. Click the link to continue.
            </p>
            <button
              onClick={() => requestEmailVerification.mutate()}
              disabled={requestEmailVerification.isPending}
              className="flex h-10 w-full items-center justify-center rounded-md border text-sm font-medium hover:bg-accent disabled:opacity-50"
            >
              {requestEmailVerification.isPending
                ? 'Sending...'
                : 'Resend verification email'}
            </button>
            {requestEmailVerification.isSuccess && (
              <p className="text-sm text-green-600">Verification email sent!</p>
            )}
            {requestEmailVerification.isError && (
              <p className="text-sm text-destructive">
                {requestEmailVerification.error.message}
              </p>
            )}
            <button
              onClick={() => setStep('create-org')}
              className="flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
            >
              I&apos;ve verified my email
            </button>
            <button
              onClick={() => setStep('create-org')}
              className="flex h-10 w-full items-center justify-center rounded-md border text-sm font-medium hover:bg-accent"
            >
              Skip for now
            </button>
          </div>
        )}

        {step === 'create-org' && (
          <form onSubmit={onCreateOrg} className="space-y-4">
            <h2 className="text-lg font-semibold">Step 2: Create your organization</h2>
            <div>
              <label className="text-sm font-medium" htmlFor="orgName">
                Organization name
              </label>
              <input
                type="text"
                id="orgName"
                className="mt-1 flex h-10 w-full rounded-md border bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="My Company"
                {...orgForm.register('name', { required: 'Organization name is required' })}
              />
              {orgForm.formState.errors.name && (
                <p className="mt-1 text-sm text-destructive">
                  {orgForm.formState.errors.name.message}
                </p>
              )}
            </div>
            {createOrg.isError && (
              <p className="text-sm text-destructive">{createOrg.error.message}</p>
            )}
            <button
              type="submit"
              disabled={createOrg.isPending}
              className="flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50"
            >
              {createOrg.isPending ? 'Creating...' : 'Create Organization'}
            </button>
          </form>
        )}

        {step === 'create-project' && (
          <form onSubmit={onCreateProject} className="space-y-4">
            <h2 className="text-lg font-semibold">Step 3: Create your first project</h2>
            <div>
              <label className="text-sm font-medium" htmlFor="projectName">
                Project name
              </label>
              <input
                type="text"
                id="projectName"
                className="mt-1 flex h-10 w-full rounded-md border bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="My First Project"
                {...projectForm.register('name', { required: 'Project name is required' })}
              />
              {projectForm.formState.errors.name && (
                <p className="mt-1 text-sm text-destructive">
                  {projectForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium" htmlFor="projectDescription">
                Description <span className="text-muted-foreground">(optional)</span>
              </label>
              <input
                type="text"
                id="projectDescription"
                className="mt-1 flex h-10 w-full rounded-md border bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="A brief description of your project"
                {...projectForm.register('description')}
              />
            </div>
            {createProject.isError && (
              <p className="text-sm text-destructive">{createProject.error.message}</p>
            )}
            <button
              type="submit"
              disabled={createProject.isPending}
              className="flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50"
            >
              {createProject.isPending ? 'Creating...' : 'Create Project & Go to Dashboard'}
            </button>
            <button
              type="button"
              onClick={() => navigate({ to: '/dashboard' })}
              className="flex h-10 w-full items-center justify-center rounded-md border text-sm font-medium hover:bg-accent"
            >
              Skip, go to dashboard
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
