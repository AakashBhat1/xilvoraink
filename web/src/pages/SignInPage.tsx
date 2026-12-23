import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  BadgeCheck,
  Building2,
  Check,
  Eye,
  EyeOff,
  Globe,
  Info,
  LogOut,
  UserCheck,
} from 'lucide-react';
import { usePublishingStore } from '../store/usePublishingStore';
import { useToast } from '../context/ToastContext';
import { usePageSeo } from '../utils/seo';
import { BrandWordmark } from '../components/common/EditorialMedia';
import { Modal } from '../components/common/Modal';
import { PageTransition } from '../components/common/MotionPrimitives';

const authSchema = z.object({
  fullName: z.string().optional(),
  email: z.string().email('Enter a valid email address (e.g., name@institution.edu).'),
  password: z.string().min(8, 'Password must be at least 8 characters long.'),
  institution: z.string().optional(),
  rememberMe: z.boolean().optional(),
});

type AuthFormValues = z.infer<typeof authSchema>;

export function SignInPage({
  defaultMode,
}: {
  defaultMode?: 'signin' | 'register';
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const demoAccount = usePublishingStore((s) => s.demoAccount);
  const signInDemo = usePublishingStore((s) => s.signInDemo);
  const signOutDemo = usePublishingStore((s) => s.signOutDemo);

  const initialMode: 'signin' | 'register' =
    defaultMode ??
    (location.pathname === '/register' ? 'register' : 'signin');

  const [mode, setMode] = useState<'signin' | 'register'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  useEffect(() => {
    if (defaultMode) {
      setMode(defaultMode);
    } else if (location.pathname === '/register') {
      setMode('register');
    } else if (location.pathname === '/login') {
      setMode('signin');
    }
  }, [defaultMode, location.pathname]);

  usePageSeo({
    title:
      mode === 'register'
        ? 'Create Account (Frontend Demo) | Xilvora Ink'
        : 'Sign In (Frontend Demo) | Xilvora Ink',
    description:
      'Sign in or register a simulated researcher account on Xilvora Ink to manage saved reading lists, manuscript drafts, and demonstration orders.',
    canonicalPath: mode === 'register' ? '/register' : '/login',
  });

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      institution: '',
      rememberMe: true,
    },
  });

  const onSubmit = (values: AuthFormValues) => {
    if (mode === 'register' && (!values.fullName || values.fullName.trim().length < 2)) {
      setError('fullName', {
        type: 'manual',
        message: 'Please enter your full name to create a demonstration account.',
      });
      return;
    }

    const displayName =
      values.fullName?.trim() ||
      values.email
        .split('@')[0]
        .replace(/[._-]/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    signInDemo({
      name: displayName,
      email: values.email.trim(),
      institution:
        values.institution?.trim() ||
        'Northbridge Institute of Technology (Demo)',
      orcidDemo: '0000-0000-0000-0001 (Demo)',
      role: 'Researcher',
    });

    showToast({
      title:
        mode === 'register'
          ? 'Demo Account Created & Signed In'
          : 'Signed In (Frontend Demo)',
      message: `Active local session for ${displayName}.`,
      variant: 'success',
    });
    navigate('/account');
  };

  const handleSsoDemo = (provider: string) => {
    signInDemo({
      name: `Dr. Clara Linwood (${provider} Demo)`,
      email: 'c.linwood@demo.xilvora.ink',
      institution: 'Northbridge Institute of Technology (Demo)',
      orcidDemo: '0000-0000-0000-0001 (Demo)',
      role: 'Author',
    });
    showToast({
      title: `${provider} Demo Session Started`,
      message: 'Simulated researcher session persisted locally.',
      variant: 'success',
    });
    navigate('/account');
  };

  return (
    <PageTransition>
      <div className="grid min-h-[calc(100vh-140px)] grid-cols-1 lg:grid-cols-12">
        {/* Left Panel: Brand & Benefits with Geometric Lime SVG (Stitch sign_in_register) */}
        <section className="relative flex flex-col justify-between overflow-hidden border-b border-border bg-surface p-8 lg:col-span-5 lg:border-b-0 lg:border-r lg:p-14">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <svg
              className="h-full w-full opacity-75"
              fill="none"
              viewBox="0 0 600 800"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="480" cy="140" r="180" stroke="#D8FD34" strokeWidth="1.75" />
              <circle
                cx="480"
                cy="140"
                r="120"
                stroke="#C5C9AD"
                strokeDasharray="4 6"
                strokeWidth="1"
              />
              <line x1="0" y1="620" x2="600" y2="380" stroke="#D8FD34" strokeWidth="1.75" />
              <line x1="80" y1="0" x2="80" y2="800" stroke="#E8E8E8" strokeWidth="1" />
              <line x1="0" y1="480" x2="600" y2="480" stroke="#E8E8E8" strokeWidth="1" />
              <rect x="44" y="444" width="72" height="72" rx="36" stroke="#D8FD34" strokeWidth="1.75" />
            </svg>
          </div>

          <div className="relative z-10">
            <Link to="/" aria-label="Xilvora Ink Home">
              <BrandWordmark variant="dark" />
            </Link>
          </div>

          <div className="relative z-10 my-10 lg:my-0">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-page px-3.5 py-1 text-xs font-medium text-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />
              <span>Academic &amp; Professional Portal (Demo)</span>
            </span>
            <h1 className="mb-3 font-sans text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Knowledge, published beautifully.
            </h1>
            <p className="mb-8 max-w-md text-sm leading-relaxed text-muted">
              Sign in to your demonstration scholarly account to manage saved
              publications, institutional access previews, and manuscript drafts.
            </p>

            <ul className="space-y-4">
              {[
                {
                  title: 'Track manuscript submissions',
                  desc: 'Monitor simulated peer-review stages and editorial updates.',
                },
                {
                  title: 'Access institutional previews',
                  desc: 'Seamless navigation across journals, monographs, and series.',
                },
                {
                  title: 'Save searches & citations',
                  desc: 'Organize reading lists and export BibTeX or RIS citations.',
                },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lime">
                    <Check className="h-4 w-4 text-ink" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink">{item.title}</p>
                    <p className="text-xs text-muted">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-border pt-4 text-xs text-muted">
            <span>© {new Date().getFullYear()} Xilvora Ink (Demo)</span>
            <Link to="/help" className="font-medium hover:text-ink">
              Need help?
            </Link>
          </div>
        </section>

        {/* Right Panel: Sign In / Create Account Form */}
        <section className="flex items-center justify-center bg-page p-6 sm:p-10 lg:col-span-7 lg:p-16">
          <div className="w-full max-w-md">
            {demoAccount?.isSignedIn ? (
              <div className="space-y-5 rounded-card border border-border bg-surface p-6 shadow-ambient">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lime text-ink">
                    <UserCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-ink">
                      {demoAccount.name}
                    </h2>
                    <p className="text-xs text-muted">{demoAccount.email}</p>
                  </div>
                </div>
                <p className="text-xs text-muted">
                  Signed in via local demonstration session ({demoAccount.institution}).
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/account"
                    className="inline-flex min-h-[42px] items-center rounded-full bg-lime px-6 text-sm font-bold text-ink hover:bg-lime-hover"
                  >
                    Open My Account
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      signOutDemo();
                      showToast({
                        title: 'Signed Out',
                        message: 'Local demonstration session cleared.',
                        variant: 'info',
                      });
                    }}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-ink px-5 text-sm font-bold text-ink hover:bg-page"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-5 flex items-start gap-2.5 rounded-card border border-border bg-surface p-3.5 text-xs text-ink">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                  <span>
                    <strong>Client-Side Demo Auth:</strong> Credentials are
                    validated locally and stored in <code>localStorage</code>. Do
                    not enter real personal passwords.
                  </span>
                </div>

                {/* Pill Mode Tabs */}
                <div
                  role="tablist"
                  aria-label="Authentication mode"
                  className="mb-8 grid grid-cols-2 rounded-full border border-border bg-surface-soft p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signin'}
                    onClick={() => setMode('signin')}
                    className={`rounded-full px-4 py-2.5 text-sm transition-all ${
                      mode === 'signin'
                        ? 'bg-lime font-bold text-ink'
                        : 'font-medium text-muted hover:text-ink'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'register'}
                    onClick={() => setMode('register')}
                    className={`rounded-full px-4 py-2.5 text-sm transition-all ${
                      mode === 'register'
                        ? 'bg-lime font-bold text-ink'
                        : 'font-medium text-muted hover:text-ink'
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-ink">
                    {mode === 'signin' ? 'Welcome back' : 'Create your account'}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    {mode === 'signin'
                      ? 'Enter your demonstration credentials to access your account.'
                      : 'Join Xilvora Ink to save articles, books, and manuscript drafts.'}
                  </p>
                </div>

                <form
                  noValidate
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  {mode === 'register' && (
                    <>
                      <div>
                        <label
                          htmlFor="auth-fullname"
                          className="mb-1.5 block text-sm font-medium text-ink"
                        >
                          Full name *
                        </label>
                        <input
                          id="auth-fullname"
                          type="text"
                          autoComplete="name"
                          placeholder="Dr. Clara Linwood"
                          {...register('fullName')}
                          className="min-h-[46px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
                        />
                        {errors.fullName && (
                          <p className="mt-1 text-xs font-medium text-error">
                            {errors.fullName.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="auth-inst"
                          className="mb-1.5 block text-sm font-medium text-ink"
                        >
                          Institution (Optional)
                        </label>
                        <input
                          id="auth-inst"
                          type="text"
                          placeholder="Northbridge Institute of Technology"
                          {...register('institution')}
                          className="min-h-[46px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="mb-1.5 block text-sm font-medium text-ink"
                    >
                      Email address *
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      placeholder="name@institution.edu"
                      {...register('email')}
                      aria-invalid={errors.email ? 'true' : 'false'}
                      className="min-h-[46px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs font-medium text-error">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="auth-password"
                        className="block text-sm font-medium text-ink"
                      >
                        Password *
                      </label>
                      {mode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => setForgotOpen(true)}
                          className="text-xs font-medium text-ink hover:underline decoration-lime decoration-2 underline-offset-4"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={
                          mode === 'signin'
                            ? 'current-password'
                            : 'new-password'
                        }
                        placeholder="Minimum 8 characters"
                        {...register('password')}
                        aria-invalid={errors.password ? 'true' : 'false'}
                        className="min-h-[46px] w-full rounded-full border border-border bg-page pl-5 pr-12 text-sm text-ink focus:border-ink"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? 'Hide password' : 'Show password'
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-xs font-medium text-error">
                        {errors.password.message}
                      </p>
                    )}
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2.5 pt-1 text-sm text-ink">
                    <input
                      type="checkbox"
                      {...register('rememberMe')}
                      className="h-4 w-4 rounded accent-ink"
                    />
                    <span>Remember me (local browser session)</span>
                  </label>

                  <button
                    type="submit"
                    className="mt-2 min-h-[46px] w-full rounded-full bg-lime px-7 py-3 text-sm font-bold text-ink transition-all hover:bg-lime-hover active:scale-95"
                  >
                    {mode === 'signin'
                      ? 'Sign in (Demo)'
                      : 'Create account (Demo)'}
                  </button>
                </form>

                {/* Divider */}
                <div className="relative my-7">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-page px-4 text-xs font-medium text-muted">
                      or continue with (demo SSO)
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => handleSsoDemo('Shibboleth')}
                    className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-border bg-page px-5 text-sm font-medium text-ink transition-colors hover:border-ink"
                  >
                    <Building2 className="h-4 w-4" aria-hidden="true" />
                    <span>Institutional Login / Shibboleth (Demo)</span>
                  </button>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleSsoDemo('ORCID')}
                      className="flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-border bg-page px-4 text-sm font-medium text-ink transition-colors hover:border-ink"
                    >
                      <BadgeCheck className="h-4 w-4 text-olive" aria-hidden="true" />
                      <span>ORCID</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSsoDemo('Google')}
                      className="flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-border bg-page px-4 text-sm font-medium text-ink transition-colors hover:border-ink"
                    >
                      <Globe className="h-4 w-4" aria-hidden="true" />
                      <span>Google</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Demonstration Password"
        subtitle="Frontend simulation only — no email reset link is dispatched."
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            showToast({
              title: 'Password Reset Simulated',
              message: `If ${forgotEmail || 'your account'} existed on a live server, a reset link would be sent.`,
              variant: 'info',
            });
            setForgotOpen(false);
            setForgotEmail('');
          }}
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="forgot-email"
              className="mb-1.5 block text-xs font-bold text-ink"
            >
              Registered Email Address
            </label>
            <input
              id="forgot-email"
              type="email"
              required
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="name@institution.edu"
              className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-lime py-2.5 text-sm font-bold text-ink hover:bg-lime-hover"
          >
            Simulate Reset Request
          </button>
        </form>
      </Modal>
    </PageTransition>
  );
}

export default SignInPage;
