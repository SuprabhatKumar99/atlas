import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, MailCheck } from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';

export function LoginPage() {
  const navigate = useNavigate();
  const signInDemo = useAtlasStore((s) => s.signInDemo);
  const pushToast = useAtlasStore((s) => s.pushToast);

  const [email, setEmail] = useState('elena.rostova@atlas-demo.io');
  const [password, setPassword] = useState('atlas-demo-2026');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || password.length < 6) {
      setError('Enter a valid email address and a password of at least 6 characters.');
      return;
    }
    setError(null);
    signInDemo(email);
    pushToast({ title: 'Signed in to ATLAS Demo', description: `Welcome back, ${email}`, tone: 'success' });
    navigate('/app');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono text-[var(--accent-primary)]">OPERATOR ACCESS · DEMO AUTH</p>
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] mt-1">Sign in to ATLAS</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Pre-populated demo credentials are ready below, or jump straight into the workspace.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="login-email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
            Work Email
          </label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="login-password" className="text-xs font-medium text-[var(--text-secondary)]">
              Password
            </label>
            <Link to="/forgot-password" className="text-xs text-[var(--accent-primary)] hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          />
        </div>

        {error && <p role="alert" className="text-xs text-[var(--status-critical)]">{error}</p>}

        <button
          type="submit"
          className="w-full py-2.5 px-4 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90 cursor-pointer"
        >
          Sign In to Operations
        </button>

        <button
          type="button"
          onClick={() => {
            signInDemo();
            navigate('/app');
          }}
          className="w-full py-2.5 px-4 text-xs font-medium rounded border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
        >
          Explore Live Demo Instantly (No Credentials Needed)
        </button>
      </form>

      <div className="p-3.5 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-secondary)]">
        Demo account: elena.rostova@atlas-demo.io / atlas-demo-2026
      </div>

      <p className="text-xs text-[var(--text-secondary)] text-center">
        Need a demonstration profile?{' '}
        <Link to="/register" className="text-[var(--accent-primary)] font-medium hover:underline">
          Create Demo Account
        </Link>
      </p>
    </div>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const signInDemo = useAtlasStore((s) => s.signInDemo);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || password.length < 8) {
      setError('Provide your full name, a valid email address, and an 8+ character password.');
      return;
    }
    setError(null);
    signInDemo(email, name);
    navigate('/verify-email');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono text-[var(--accent-primary)]">REGISTRATION · DEMO WORKSPACE</p>
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] mt-1">Create operator profile</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Simulated registration stored locally in your browser.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="reg-name" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Full Name</label>
          <input
            id="reg-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          />
        </div>
        <div>
          <label htmlFor="reg-email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Business Email</label>
          <input
            id="reg-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          />
        </div>
        <div>
          <label htmlFor="reg-pass" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Password (min 8 chars)</label>
          <input
            id="reg-pass"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          />
        </div>
        {error && <p role="alert" className="text-xs text-[var(--status-critical)]">{error}</p>}
        <button
          type="submit"
          className="w-full py-2.5 px-4 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] cursor-pointer"
        >
          Create Demo Profile
        </button>
      </form>

      <p className="text-xs text-[var(--text-secondary)] text-center">
        Already registered?{' '}
        <Link to="/login" className="text-[var(--accent-primary)] font-medium hover:underline">Sign In</Link>
      </p>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    setSent(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono text-[var(--accent-primary)]">ACCOUNT RECOVERY</p>
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] mt-1">Reset your password</h1>
      </div>
      {sent ? (
        <div className="p-5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
          <CheckCircle2 className="w-7 h-7 text-[var(--status-success)]" />
          <p className="text-sm font-medium text-[var(--text-primary)]">Recovery link simulated</p>
          <p className="text-xs text-[var(--text-secondary)]">
            Proceed directly to the simulated reset form below.
          </p>
          <Link to="/reset-password" className="inline-block text-xs font-semibold text-[var(--accent-primary)] hover:underline">
            Continue to Reset Password →
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fp-email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Work Email</label>
            <input
              id="fp-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="elena.rostova@atlas-demo.io"
              className="w-full px-3.5 py-2.5 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 px-4 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] cursor-pointer"
          >
            Send Reset Link
          </button>
        </form>
      )}
      <Link to="/login" className="block text-center text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
        Return to Sign In
      </Link>
    </div>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const pushToast = useAtlasStore((s) => s.pushToast);
  const [pass, setPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pass.length < 8 || pass !== confirm) {
      setError('Passwords must match and contain at least 8 characters.');
      return;
    }
    pushToast({ title: 'Password updated (demo)', tone: 'success' });
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono text-[var(--accent-primary)]">SECURITY</p>
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] mt-1">Set new password</h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="rp-new" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">New Password</label>
          <input
            id="rp-new"
            type="password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          />
        </div>
        <div>
          <label htmlFor="rp-confirm" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Confirm Password</label>
          <input
            id="rp-confirm"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          />
        </div>
        {error && <p role="alert" className="text-xs text-[var(--status-critical)]">{error}</p>}
        <button
          type="submit"
          className="w-full py-2.5 px-4 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] cursor-pointer"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}

export function VerifyEmailPage() {
  return (
    <div className="space-y-5 text-center">
      <MailCheck className="w-10 h-10 text-[var(--accent-primary)] mx-auto" />
      <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">Email verification ready</h1>
      <p className="text-sm text-[var(--text-secondary)]">
        In this frontend showcase, verification is completed automatically so you can enter the workspace right away.
      </p>
      <Link
        to="/app"
        className="inline-block px-6 py-2.5 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)]"
      >
        Launch Operations Command Center
      </Link>
    </div>
  );
}
