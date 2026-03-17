import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import './LoginPage.css';

const roleRedirectMap = {
  admin: '/admin/dashboard',
  cashier: '/staff/pos',
  barista: '/staff/queue',
  customer: '/menu',
};

function resolveRedirect(slug) {
  return roleRedirectMap[slug] || '/menu';
}

export default function LoginPage() {
  const navigate = useNavigate();
  const login    = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const loading  = useAuthStore((s) => s.loading);
  const error    = useAuthStore((s) => s.error);

  const [mode, setMode]     = useState('signin');
  const [agreed, setAgreed] = useState(false);
  const [localErr, setLocalErr] = useState('');
  const [signInForm, setSignInForm] = useState({ email: '', password: '' });
  const [signUpForm, setSignUpForm] = useState({
    name: '', email: '', phone: '', password: '', password_confirmation: '',
  });

  const si = (field) => (e) => setSignInForm((p) => ({ ...p, [field]: e.target.value }));
  const su = (field) => (e) => setSignUpForm((p) => ({ ...p, [field]: e.target.value }));

  const handleSignIn = async (e) => {
    e.preventDefault();
    setLocalErr('');
    const result = await login(signInForm);
    if (result.success) navigate(resolveRedirect(result.user?.role?.slug), { replace: true });
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLocalErr('');
    if (!agreed) return setLocalErr('Please agree to the Terms & Conditions.');
    if (signUpForm.password !== signUpForm.password_confirmation) return setLocalErr('Passwords do not match.');
    if (signUpForm.password.length < 8) return setLocalErr('Password must be at least 8 characters.');
    const result = await register(signUpForm);
    if (result.success) navigate(resolveRedirect(result.user?.role?.slug), { replace: true });
  };

  const switchTo = (m) => { setMode(m); setLocalErr(''); };
  const displayErr = localErr || error;
  const isSignUp   = mode === 'signup';

  return (
    <div className={`lp-root ${isSignUp ? 'lp-signup-mode' : ''}`}>

      {/* Ambient BG */}
      <div className="lp-ambient">
        <span className="lp-orb lp-orb1" />
        <span className="lp-orb lp-orb2" />
        <span className="lp-orb lp-orb3" />
      </div>
      <div className="lp-grain" />

      {/* ── Home button (top-left, always visible) ── */}
      <Link to="/" className="lp-home-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
        Home
      </Link>

      {/* ── Card container ── */}
      <div className="lp-container">

        {/* SIGN IN */}
        <div className="lp-form-panel lp-signin-panel">
          <div className="lp-form-inner">
            <Link to="/" className="lp-logo">Valco<em>Cafe</em></Link>
            <h2>Welcome Back</h2>
            <p className="lp-desc">Sign in to your account to continue</p>

            {displayErr && mode === 'signin' && (
              <div className="lp-error"><span>⚠</span> {displayErr}</div>
            )}

            <form onSubmit={handleSignIn} noValidate>
              <div className="lp-field">
                <label htmlFor="si-email">Email</label>
                <input id="si-email" type="email" placeholder="you@email.com"
                  value={signInForm.email} onChange={si('email')}
                  autoComplete="email" required />
              </div>
              <div className="lp-field">
                <label htmlFor="si-pass">Password</label>
                <input id="si-pass" type="password" placeholder="••••••••"
                  value={signInForm.password} onChange={si('password')}
                  autoComplete="current-password" required />
              </div>
              <button type="submit" className="lp-btn lp-btn-primary" disabled={loading}>
                {loading && mode === 'signin' ? <><span className="lp-spinner" /> Signing In...</> : 'Sign In'}
              </button>
            </form>

            <p className="lp-mobile-switch">
              Don't have an account?{' '}
              <button type="button" onClick={() => switchTo('signup')}>Sign Up</button>
            </p>
          </div>
        </div>

        {/* SIGN UP */}
        <div className="lp-form-panel lp-signup-panel">
          <div className="lp-form-inner">
            <Link to="/" className="lp-logo">Valco<em>Cafe</em></Link>
            <h2>Join ValcoCafe</h2>
            <p className="lp-desc">Create your account — it's free</p>

            {displayErr && mode === 'signup' && (
              <div className="lp-error"><span>⚠</span> {displayErr}</div>
            )}

            <form onSubmit={handleSignUp} noValidate>
              <div className="lp-field-row">
                <div className="lp-field">
                  <label htmlFor="su-name">Full Name</label>
                  <input id="su-name" type="text" placeholder="Juan dela Cruz"
                    value={signUpForm.name} onChange={su('name')}
                    autoComplete="name" required />
                </div>
                <div className="lp-field">
                  <label htmlFor="su-phone">Phone <span className="lp-opt">(opt)</span></label>
                  <input id="su-phone" type="tel" placeholder="+63 912 345 6789"
                    value={signUpForm.phone} onChange={su('phone')} autoComplete="tel" />
                </div>
              </div>
              <div className="lp-field">
                <label htmlFor="su-email">Email</label>
                <input id="su-email" type="email" placeholder="you@email.com"
                  value={signUpForm.email} onChange={su('email')}
                  autoComplete="email" required />
              </div>
              <div className="lp-field-row">
                <div className="lp-field">
                  <label htmlFor="su-pass">Password</label>
                  <input id="su-pass" type="password" placeholder="Min. 8 chars"
                    value={signUpForm.password} onChange={su('password')}
                    autoComplete="new-password" minLength={8} required />
                </div>
                <div className="lp-field">
                  <label htmlFor="su-confirm">Confirm</label>
                  <input id="su-confirm" type="password" placeholder="Repeat"
                    value={signUpForm.password_confirmation} onChange={su('password_confirmation')}
                    autoComplete="new-password" minLength={8} required />
                </div>
              </div>

              {/* Terms & Conditions */}
              <label className="lp-terms">
                <div className="lp-checkbox-wrap">
                  <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                  <span className="lp-checkmark" />
                </div>
                <span className="lp-terms-text">
                  I agree to the{' '}
                  <a href="/terms" target="_blank" rel="noopener noreferrer" className="lp-terms-link">
                    Terms &amp; Conditions
                  </a>{' '}
                  and{' '}
                  <a href="/privacy" target="_blank" rel="noopener noreferrer" className="lp-terms-link">
                    Privacy Policy
                  </a>
                </span>
              </label>

              <button type="submit" className="lp-btn lp-btn-primary" disabled={loading || !agreed}>
                {loading && mode === 'signup' ? <><span className="lp-spinner" /> Creating...</> : 'Create Account'}
              </button>
            </form>

            <p className="lp-mobile-switch">
              Already have an account?{' '}
              <button type="button" onClick={() => switchTo('signin')}>Sign In</button>
            </p>
          </div>
        </div>

        {/* SLIDING OVERLAY */}
        <div className="lp-overlay-wrap">
          <div className="lp-overlay">
            <div className="lp-overlay-panel lp-overlay-left">
              <div className="lp-overlay-content">
                <h2>Welcome Back!</h2>
                <p>Already have an account? Sign in and continue your ValcoCafe experience.</p>
                <button type="button" className="lp-btn lp-btn-ghost" onClick={() => switchTo('signin')}>Sign In</button>
              </div>
            </div>
            <div className="lp-overlay-panel lp-overlay-right">
              <div className="lp-overlay-content">
                <div className="lp-overlay-logo">Valco<em>Cafe</em></div>
                <h2>Hello, Friend!</h2>
                <p>New here? Create an account and discover the ValcoCafe experience.</p>
                <button type="button" className="lp-btn lp-btn-ghost" onClick={() => switchTo('signup')}>Sign Up</button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}