import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { ContactMessage, SiteContent } from '../types/site';
import {
  buildWhatsappUrl,
  formatFullWhatsappNumber,
  validateWhatsappInput,
} from '../utils/whatsapp';
import { FloatingWhatsApp } from './FloatingWhatsApp';
import { ImageUploadField } from './ImageUploadField';

interface AdminPageProps {
  siteContent: SiteContent;
  onContentSaved: (updated: SiteContent) => void;
  onExitAdmin: () => void;
}

type AuthScreenMode = 'login' | 'reset' | 'setup';

type AdminTab =
  | 'sections'
  | 'hero'
  | 'theme'
  | 'navigation'
  | 'stats'
  | 'aboutSkillsServices'
  | 'media'
  | 'teamTestimonials'
  | 'packages'
  | 'contact'
  | 'whatsappSettings'
  | 'messages'
  | 'security';

const TAB_ITEMS: { id: AdminTab; label: string }[] = [
  { id: 'sections', label: 'Sections Visibility' },
  { id: 'hero', label: 'Hero & Branding' },
  { id: 'theme', label: 'Theme & Colors' },
  { id: 'navigation', label: 'Navigation & CV' },
  { id: 'stats', label: 'Statistics' },
  { id: 'aboutSkillsServices', label: 'About, Skills & Services' },
  { id: 'media', label: 'Videos, Gallery & Awards' },
  { id: 'teamTestimonials', label: 'Team & Testimonials' },
  { id: 'packages', label: 'Training Packages' },
  { id: 'contact', label: 'Contact & Socials' },
  { id: 'whatsappSettings', label: 'Settings: WhatsApp' },
  { id: 'messages', label: 'Contact Inbox' },
  { id: 'security', label: 'Security & Account' },
];

const COUNTRY_CODE_OPTIONS = [
  { code: '+977', label: 'Nepal (+977)' },
  { code: '+91', label: 'India (+91)' },
  { code: '+1', label: 'USA / Canada (+1)' },
  { code: '+44', label: 'United Kingdom (+44)' },
  { code: '+971', label: 'UAE (+971)' },
  { code: '+61', label: 'Australia (+61)' },
  { code: '+65', label: 'Singapore (+65)' },
  { code: '+60', label: 'Malaysia (+60)' },
  { code: '+81', label: 'Japan (+81)' },
];

export function AdminPage({ siteContent, onContentSaved, onExitAdmin }: AdminPageProps) {
  // Keep auth token strictly in React memory (never localStorage/sessionStorage)
  const [bearerToken, setBearerToken] = useState<string>('');
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [mustChangeCredentials, setMustChangeCredentials] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [authScreen, setAuthScreen] = useState<AuthScreenMode>('login');

  // Login inputs
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Change credentials inputs (first login & security tab)
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPasswords, setShowNewPasswords] = useState(false);

  // Password Reset inputs
  const [resetUsername, setResetUsername] = useState('');
  const [resetKey, setResetKey] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');

  // Recovery code state
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const [copiedRecovery, setCopiedRecovery] = useState(false);

  // CMS Draft State
  const [activeTab, setActiveTab] = useState<AdminTab>('hero');
  const [draft, setDraft] = useState<SiteContent>(siteContent);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveMessage, setSaveMessage] = useState('');

  // Messages Inbox
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messagesNotice, setMessagesNotice] = useState('');
  const [messagesError, setMessagesError] = useState('');

  // Dedicated WhatsApp Settings Feedback
  const [waSaveState, setWaSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [waSaveMsg, setWaSaveMsg] = useState('');

  useEffect(() => {
    setDraft(siteContent);
  }, [siteContent]);

  const authHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = {
      'X-Requested-With': 'XMLHttpRequest',
    };
    if (bearerToken) {
      headers.Authorization = `Bearer ${bearerToken}`;
    }
    return headers;
  }, [bearerToken]);

  const checkSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/session', {
        headers: authHeaders(),
      });
      const data = (await res.json()) as {
        authenticated: boolean;
        username?: string;
        mustChangeCredentials?: boolean;
        needsInitialSetup?: boolean;
      };
      if (data.needsInitialSetup) {
        setAuthScreen('setup');
      }
      setAuthenticated(Boolean(data.authenticated));
      setMustChangeCredentials(Boolean(data.mustChangeCredentials));
      setAdminUsername(data.username || '');
    } catch {
      setAuthenticated(false);
    } finally {
      setAuthChecked(true);
    }
  }, [authHeaders]);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const fetchProtectedData = useCallback(async () => {
    if (!authenticated || mustChangeCredentials) return;
    setLoadingMessages(true);
    setMessagesError('');
    setMessagesNotice('');
    try {
      const [msgRes, recRes] = await Promise.all([
        fetch('/api/admin/messages', { headers: authHeaders() }),
        fetch('/api/admin/recovery-code', { headers: authHeaders() }),
      ]);
      const msgData = (await msgRes.json()) as {
        messages?: ContactMessage[];
        warning?: string;
        error?: string;
      };
      if (msgRes.ok) {
        setMessages(msgData.messages || []);
        if (msgData.warning) setMessagesNotice(msgData.warning);
      } else {
        setMessagesError(msgData.error || 'Could not load contact messages.');
      }
      if (recRes.ok) {
        const recData = (await recRes.json()) as { recoveryCode?: string | null };
        if (recData.recoveryCode) setRecoveryCode(recData.recoveryCode);
      }
    } catch {
      setMessagesError('Network error while loading contact messages.');
    } finally {
      setLoadingMessages(false);
    }
  }, [authenticated, mustChangeCredentials, authHeaders]);

  useEffect(() => {
    void fetchProtectedData();
  }, [fetchProtectedData]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ username: loginUser, password: loginPass }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        username?: string;
        mustChangeCredentials?: boolean;
        token?: string;
        error?: string;
        code?: string;
      };

      if (!res.ok) {
        if (data.code === 'SETUP_REQUIRED') {
          setAuthScreen('setup');
        }
        setAuthError(data.error || 'Login failed.');
        return;
      }

      if (data.token) setBearerToken(data.token);
      setAuthenticated(true);
      setAdminUsername(data.username || loginUser);
      setMustChangeCredentials(Boolean(data.mustChangeCredentials));
      if (data.mustChangeCredentials) {
        setCurrentPassword(loginPass);
      }
      setLoginPass('');
    } catch {
      setAuthError('Network error while logging in.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleInitialSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/auth/initial-setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          username: newUsername,
          password: newPassword,
          confirmPassword,
        }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        username?: string;
        token?: string;
        recoveryCode?: string;
        error?: string;
      };
      if (!res.ok) {
        setAuthError(data.error || 'Setup failed.');
        return;
      }
      if (data.token) setBearerToken(data.token);
      if (data.recoveryCode) setRecoveryCode(data.recoveryCode);
      setAuthenticated(true);
      setMustChangeCredentials(false);
      setAdminUsername(data.username || newUsername);
    } catch {
      setAuthError('Network error during setup.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleUpdateCredentials = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/auth/update-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({
          currentPassword,
          newUsername,
          newPassword,
          confirmPassword,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        username?: string;
        mustChangeCredentials?: boolean;
        token?: string;
        recoveryCode?: string;
        error?: string;
      };
      if (!res.ok) {
        setAuthError(data.error || 'Could not update credentials.');
        return;
      }
      if (data.token) setBearerToken(data.token);
      if (data.recoveryCode) setRecoveryCode(data.recoveryCode);
      setAdminUsername(data.username || newUsername);
      setMustChangeCredentials(false);
      setCurrentPassword('');
      setNewUsername('');
      setNewPassword('');
      setConfirmPassword('');
      setAuthNotice('Admin username and password updated securely.');
    } catch {
      setAuthError('Network error while updating credentials.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          username: resetUsername,
          recoveryCode: resetKey,
          newPassword: resetNewPass,
          confirmPassword: resetConfirmPass,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        recoveryCode?: string;
        error?: string;
      };
      if (!res.ok) {
        setAuthError(data.error || 'Password reset failed.');
        return;
      }
      setAuthNotice('Password reset successfully. Please sign in with your new password.');
      if (data.recoveryCode) setRecoveryCode(data.recoveryCode);
      setResetKey('');
      setResetNewPass('');
      setResetConfirmPass('');
      setAuthScreen('login');
    } catch {
      setAuthError('Network error during password reset.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: authHeaders(),
    });
    setBearerToken('');
    setAuthenticated(false);
    setMustChangeCredentials(false);
    setAuthScreen('login');
  };

  const handleSaveContent = async () => {
    setSaveState('saving');
    setSaveMessage('');
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify(draft),
      });
      const data = (await res.json()) as { ok?: boolean; content?: SiteContent; error?: string };
      if (!res.ok || !data.content) {
        setSaveState('error');
        setSaveMessage(data.error || 'Failed to save changes.');
        return;
      }
      onContentSaved(data.content);
      setSaveState('saved');
      setSaveMessage('All website updates saved and published.');
      window.setTimeout(() => setSaveState('idle'), 3000);
    } catch {
      setSaveState('error');
      setSaveMessage('Network error while saving.');
    }
  };

  const handleSaveWhatsappSettings = async () => {
    const wa = draft.settings.whatsapp;
    const validation = validateWhatsappInput(wa.countryCode, wa.phoneNumber);
    if (!validation.valid) {
      setWaSaveState('error');
      setWaSaveMsg(validation.error || 'Please enter a valid country code and phone number.');
      return;
    }

    setWaSaveState('saving');
    setWaSaveMsg('');
    try {
      const res = await fetch('/api/admin/settings/whatsapp', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({
          countryCode: validation.cleanCountryCode,
          phoneNumber: validation.cleanPhoneNumber,
          defaultMessage: wa.defaultMessage,
          enabled: wa.enabled,
          visible: wa.visible,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        content?: SiteContent;
        error?: string;
      };
      if (!res.ok || !data.content) {
        setWaSaveState('error');
        setWaSaveMsg(data.error || 'Failed to save WhatsApp settings.');
        return;
      }
      setDraft(data.content);
      onContentSaved(data.content);
      setWaSaveState('saved');
      setWaSaveMsg(
        `WhatsApp settings saved (${formatFullWhatsappNumber(data.content.settings.whatsapp)}). All site buttons updated.`
      );
    } catch {
      setWaSaveState('error');
      setWaSaveMsg('Network error while saving WhatsApp settings.');
    }
  };

  const handleRegenerateRecovery = async () => {
    const res = await fetch('/api/admin/recovery-code', {
      method: 'POST',
      headers: authHeaders(),
    });
    if (res.ok) {
      const data = (await res.json()) as { recoveryCode: string };
      setRecoveryCode(data.recoveryCode);
    }
  };

  const handleMessageStatus = async (id: string, status: 'read' | 'unread') => {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    }
  };

  const handleDeleteMessage = async (id: string) => {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#030917] text-slate-300">
        Verifying session...
      </div>
    );
  }

  // 1. LOGIN / RESET / PRODUCTION SETUP SCREEN
  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#030917] via-[#071834] to-[#041d38] p-4 text-slate-100">
        <div className="w-full max-w-md rounded-3xl border border-cyan-400/30 bg-[#07152b]/90 p-7 shadow-[0_0_50px_-15px_rgba(6,182,212,0.35)] backdrop-blur-xl sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-display text-lg font-bold text-white">Admin Portal</h1>
                <p className="text-xs text-slate-400">DHIRAJ SINGH · Content Control</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Site</span>
            </button>
          </div>

          {authNotice && (
            <div className="mt-5 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
              {authNotice}
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-3 text-xs text-red-300"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {authScreen === 'setup' && (
            <form onSubmit={handleInitialSetup} className="mt-6 space-y-4">
              <p className="text-xs leading-relaxed text-slate-300">
                Create your production admin username and password to initialize content control.
              </p>
              <div>
                <label htmlFor="setup-user" className="block text-xs font-semibold text-slate-300">
                  Admin Username
                </label>
                <input
                  id="setup-user"
                  type="text"
                  required
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="setup-pass" className="block text-xs font-semibold text-slate-300">
                  Password (min 8 characters)
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="setup-pass"
                    type={showNewPasswords ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 pr-11 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPasswords((v) => !v)}
                    aria-label={showNewPasswords ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-2 flex items-center px-2 text-slate-400 hover:text-white"
                  >
                    {showNewPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="setup-confirm" className="block text-xs font-semibold text-slate-300">
                  Confirm Password
                </label>
                <input
                  id="setup-confirm"
                  type={showNewPasswords ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="min-h-[44px] w-full rounded-xl bg-cyan-500 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60"
              >
                {authSubmitting ? 'Initializing...' : 'Initialize Admin Account'}
              </button>
            </form>
          )}

          {authScreen === 'login' && (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-user" className="block text-xs font-semibold text-slate-300">
                  Username / Admin ID
                </label>
                <input
                  id="login-user"
                  type="text"
                  autoComplete="username"
                  required
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  placeholder="Enter Admin ID"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="login-pass" className="block text-xs font-semibold text-slate-300">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="login-pass"
                    type={showLoginPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="Enter password"
                    className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 pr-11 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPass((v) => !v)}
                    aria-label={showLoginPass ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-2 flex items-center px-2 text-slate-400 hover:text-white"
                  >
                    {showLoginPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="min-h-[46px] w-full rounded-xl bg-cyan-500 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400 disabled:opacity-60"
              >
                {authSubmitting ? 'Signing in...' : 'Login to Dashboard'}
              </button>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthError('');
                    setAuthScreen('reset');
                  }}
                  className="text-xs font-medium text-cyan-300 hover:underline"
                >
                  Reset Password with Recovery Key
                </button>
              </div>
            </form>
          )}

          {authScreen === 'reset' && (
            <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
              <p className="text-xs leading-relaxed text-slate-300">
                Enter your Admin Username and Recovery Key (or server `ADMIN_RESET_KEY`) to set a new password.
              </p>
              <div>
                <label htmlFor="reset-user" className="block text-xs font-semibold text-slate-300">
                  Username
                </label>
                <input
                  id="reset-user"
                  type="text"
                  required
                  value={resetUsername}
                  onChange={(e) => setResetUsername(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="reset-key" className="block text-xs font-semibold text-slate-300">
                  Recovery Key
                </label>
                <input
                  id="reset-key"
                  type="text"
                  required
                  value={resetKey}
                  onChange={(e) => setResetKey(e.target.value)}
                  placeholder="16-character key"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 font-mono text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="reset-pass" className="block text-xs font-semibold text-slate-300">
                  New Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="reset-pass"
                    type={showNewPasswords ? 'text' : 'password'}
                    required
                    value={resetNewPass}
                    onChange={(e) => setResetNewPass(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 pr-11 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPasswords((v) => !v)}
                    aria-label={showNewPasswords ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-2 flex items-center px-2 text-slate-400 hover:text-white"
                  >
                    {showNewPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="reset-confirm" className="block text-xs font-semibold text-slate-300">
                  Confirm New Password
                </label>
                <input
                  id="reset-confirm"
                  type={showNewPasswords ? 'text' : 'password'}
                  required
                  value={resetConfirmPass}
                  onChange={(e) => setResetConfirmPass(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setAuthError('');
                    setAuthScreen('login');
                  }}
                  className="min-h-[44px] flex-1 rounded-xl border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white"
                >
                  Back to Login
                </button>
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="min-h-[44px] flex-1 rounded-xl bg-cyan-500 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                >
                  {authSubmitting ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  // 2. MANDATORY FIRST-LOGIN CREDENTIAL ROTATION GATE
  if (mustChangeCredentials) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#030917] via-[#071834] to-[#041d38] p-4 text-slate-100">
        <div className="w-full max-w-lg rounded-3xl border border-amber-400/40 bg-[#07152b]/95 p-7 shadow-2xl sm:p-8">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white">
                Security Update Required
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                You signed in with temporary development credentials. For security, you must change both your <strong>username</strong> and <strong>password</strong> before accessing the Admin Dashboard.
              </p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-red-300"
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleUpdateCredentials} className="mt-6 space-y-4">
            <div>
              <label htmlFor="chg-curr" className="block text-xs font-semibold text-slate-300">
                Current Password
              </label>
              <input
                id="chg-curr"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="chg-user" className="block text-xs font-semibold text-slate-300">
                New Admin Username (min 4 characters)
              </label>
              <input
                id="chg-user"
                type="text"
                required
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="e.g. dhiraj_admin"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="chg-pass" className="block text-xs font-semibold text-slate-300">
                New Password (min 8 characters)
              </label>
              <div className="relative mt-1.5">
                <input
                  id="chg-pass"
                  type={showNewPasswords ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 pr-11 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPasswords((v) => !v)}
                  aria-label={showNewPasswords ? 'Hide passwords' : 'Show passwords'}
                  className="absolute inset-y-0 right-2 flex items-center px-2 text-slate-400 hover:text-white"
                >
                  {showNewPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="chg-confirm" className="block text-xs font-semibold text-slate-300">
                Confirm New Password
              </label>
              <input
                id="chg-confirm"
                type={showNewPasswords ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[44px] rounded-xl border border-slate-700 px-4 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Logout
              </button>
              <button
                type="submit"
                disabled={authSubmitting}
                className="min-h-[44px] flex-1 rounded-xl bg-cyan-500 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60"
              >
                {authSubmitting ? 'Saving...' : 'Update Credentials & Continue'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // 3. FULL CMS ADMIN DASHBOARD WORKSPACE
  const unreadCount = messages.filter((m) => m.status === 'unread').length;

  return (
    <div className="min-h-screen bg-[#030917] text-slate-100">
      {/* Top Workspace Header */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-[#07152b]/95 px-4 py-3 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3">
          <span className="font-display text-base font-bold text-white">
            Admin Dashboard
          </span>
          <span className="text-xs text-slate-400">
            Signed in as <strong className="text-cyan-300">{adminUsername}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {saveMessage && (
            <span
              className={`text-xs font-medium ${
                saveState === 'error' ? 'text-red-400' : 'text-emerald-400'
              }`}
            >
              {saveMessage}
            </span>
          )}

          <button
            type="button"
            onClick={onExitAdmin}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-200 hover:border-cyan-400/50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>View Live Site</span>
          </button>

          <button
            type="button"
            onClick={handleSaveContent}
            disabled={saveState === 'saving'}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-cyan-500 px-4 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saveState === 'saving' ? 'Saving...' : 'Save All Changes'}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-300 hover:border-red-400/50 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Recovery key banner if newly generated */}
      {recoveryCode && (
        <div className="border-b border-cyan-500/25 bg-cyan-500/10 px-4 py-2.5 text-xs text-cyan-200 sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <span>
              <KeyRound className="mr-1.5 inline h-3.5 w-3.5" />
              Save your Admin Password Recovery Key:{' '}
              <code className="rounded bg-slate-950/70 px-2 py-0.5 font-mono font-bold text-white">
                {recoveryCode}
              </code>
            </span>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(recoveryCode);
                setCopiedRecovery(true);
                setTimeout(() => setCopiedRecovery(false), 2000);
              }}
              className="inline-flex items-center gap-1 rounded border border-cyan-400/40 px-2.5 py-1 text-xs font-semibold hover:bg-cyan-500/20"
            >
              {copiedRecovery ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              <span>{copiedRecovery ? 'Copied' : 'Copy Key'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Sidebar + Editor Grid */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-12 lg:px-6">
        <aside className="lg:col-span-3">
          <nav className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-800 bg-[#07152b] p-2.5 lg:flex-col">
            {TAB_ITEMS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                {tab.id === 'messages' && unreadCount > 0 && (
                  <span className="font-mono text-[11px] font-bold">({unreadCount})</span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        <main className="rounded-2xl border border-slate-800 bg-[#07152b] p-5 sm:p-7 lg:col-span-9">
          {/* TAB 1: SECTIONS VISIBILITY */}
          {activeTab === 'sections' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold">Enable or Disable Sections</h2>
              <p className="text-xs text-slate-400">
                Toggle which sections are visible on the public website.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(Object.keys(draft.sections) as Array<keyof SiteContent['sections']>).map(
                  (key) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3"
                    >
                      <span className="text-sm font-medium capitalize text-slate-200">{key}</span>
                      <input
                        type="checkbox"
                        checked={draft.sections[key]}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            sections: { ...prev.sections, [key]: e.target.checked },
                          }))
                        }
                        className="h-4 w-4 accent-cyan-500"
                      />
                    </label>
                  )
                )}
              </div>
            </div>
          )}

          {/* TAB 2: HERO & BRANDING */}
          {activeTab === 'hero' && (
            <div className="space-y-6">
              <h2 className="font-display text-lg font-bold">Hero, Portrait & Branding</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">Website Logo Text</label>
                  <input
                    type="text"
                    value={draft.branding.logoText}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        branding: { ...prev.branding, logoText: e.target.value },
                      }))
                    }
                    className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">Brand Tagline</label>
                  <input
                    type="text"
                    value={draft.branding.brandTagline}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        branding: { ...prev.branding, brandTagline: e.target.value },
                      }))
                    }
                    className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <ImageUploadField
                  label="Custom Logo Image (Optional)"
                  value={draft.branding.logoImageUrl}
                  prefix="logo"
                  authHeaders={authHeaders}
                  onChange={(url) =>
                    setDraft((prev) => ({
                      ...prev,
                      branding: { ...prev.branding, logoImageUrl: url },
                    }))
                  }
                />
                <ImageUploadField
                  label="Profile Portrait Photo"
                  value={draft.hero.portraitUrl}
                  prefix="portrait"
                  authHeaders={authHeaders}
                  onChange={(url) =>
                    setDraft((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, portraitUrl: url },
                    }))
                  }
                />
              </div>

              <ImageUploadField
                label="Hero Abstract Background Image (Optional)"
                value={draft.theme.heroBackgroundImage}
                prefix="herobg"
                authHeaders={authHeaders}
                onChange={(url) =>
                  setDraft((prev) => ({
                    ...prev,
                    theme: { ...prev.theme, heroBackgroundImage: url },
                  }))
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">Greeting</label>
                  <input
                    type="text"
                    value={draft.hero.greeting}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, greeting: e.target.value },
                      }))
                    }
                    className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">Hero Name</label>
                  <input
                    type="text"
                    value={draft.hero.name}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, name: e.target.value },
                      }))
                    }
                    className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Headline Prefix
                  </label>
                  <input
                    type="text"
                    value={draft.hero.headlinePrefix}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, headlinePrefix: e.target.value },
                      }))
                    }
                    className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Typing Headline Roles (comma separated)
                  </label>
                  <input
                    type="text"
                    value={draft.hero.headlineRoles.join(', ')}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        hero: {
                          ...prev.hero,
                          headlineRoles: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      }))
                    }
                    className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Hero Introduction
                </label>
                <textarea
                  rows={3}
                  value={draft.hero.description}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, description: e.target.value },
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Primary CTA Label
                  </label>
                  <input
                    type="text"
                    value={draft.hero.primaryCtaText}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, primaryCtaText: e.target.value },
                      }))
                    }
                    className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Secondary CTA Label
                  </label>
                  <input
                    type="text"
                    value={draft.hero.secondaryCtaText}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, secondaryCtaText: e.target.value },
                      }))
                    }
                    className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: THEME & COLORS */}
          {activeTab === 'theme' && (
            <div className="space-y-5">
              <h2 className="font-display text-lg font-bold">Website Colors & Default Mode</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">Default Mode</label>
                  <select
                    value={draft.theme.defaultMode}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          defaultMode: e.target.value === 'light' ? 'light' : 'dark',
                        },
                      }))
                    }
                    className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                  >
                    <option value="dark">Dark Navy + Cyan</option>
                    <option value="light">Light Ice + Cyan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Cyan Accent Color
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      type="color"
                      value={draft.theme.accentColor}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, accentColor: e.target.value },
                        }))
                      }
                      className="h-10 w-14 cursor-pointer rounded border border-slate-700 bg-slate-900"
                    />
                    <input
                      type="text"
                      value={draft.theme.accentColor}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, accentColor: e.target.value },
                        }))
                      }
                      className="min-h-[40px] flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-xs text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Secondary Blue Glow
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      type="color"
                      value={draft.theme.secondaryBlue}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, secondaryBlue: e.target.value },
                        }))
                      }
                      className="h-10 w-14 cursor-pointer rounded border border-slate-700 bg-slate-900"
                    />
                    <input
                      type="text"
                      value={draft.theme.secondaryBlue}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, secondaryBlue: e.target.value },
                        }))
                      }
                      className="min-h-[40px] flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-xs text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Navy Container Base
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      type="color"
                      value={draft.theme.navyBackground}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, navyBackground: e.target.value },
                        }))
                      }
                      className="h-10 w-14 cursor-pointer rounded border border-slate-700 bg-slate-900"
                    />
                    <input
                      type="text"
                      value={draft.theme.navyBackground}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, navyBackground: e.target.value },
                        }))
                      }
                      className="min-h-[40px] flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: NAVIGATION & CV */}
          {activeTab === 'navigation' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Top Navigation & CV Button</h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      navigation: [
                        ...prev.navigation,
                        { id: `nav-${Date.now()}`, label: 'New Link', href: '#about' },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Nav Item
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    CV Button Text
                  </label>
                  <input
                    type="text"
                    value={draft.branding.cvButtonLabel}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        branding: { ...prev.branding, cvButtonLabel: e.target.value },
                      }))
                    }
                    className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    External CV PDF URL (optional)
                  </label>
                  <input
                    type="url"
                    value={draft.branding.cvUrl}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        branding: { ...prev.branding, cvUrl: e.target.value },
                      }))
                    }
                    placeholder="https://... (leave blank for auto-generated profile CV)"
                    className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                  />
                </div>
              </div>

              <div className="space-y-3">
                {draft.navigation.map((nav, idx) => (
                  <div
                    key={nav.id}
                    className="grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3 sm:grid-cols-12"
                  >
                    <input
                      type="text"
                      value={nav.label}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const next = [...prev.navigation];
                          next[idx] = { ...next[idx], label: e.target.value };
                          return { ...prev, navigation: next };
                        })
                      }
                      className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white sm:col-span-5"
                    />
                    <input
                      type="text"
                      value={nav.href}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const next = [...prev.navigation];
                          next[idx] = { ...next[idx], href: e.target.value };
                          return { ...prev, navigation: next };
                        })
                      }
                      className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 font-mono text-xs text-cyan-300 sm:col-span-6"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          navigation: prev.navigation.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Remove nav link"
                      className="inline-flex h-[38px] items-center justify-center rounded-lg border border-slate-700 text-slate-400 hover:text-red-400 sm:col-span-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: STATISTICS */}
          {activeTab === 'stats' && (
            <div className="space-y-5">
              <h2 className="font-display text-lg font-bold">Hero Statistics (4 Cards)</h2>
              <p className="text-xs text-slate-400">
                Enter verified numbers only. Counts animate smoothly on load.
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {draft.stats.map((stat, idx) => (
                  <div
                    key={stat.id}
                    className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const next = [...prev.stats];
                          next[idx] = { ...next[idx], label: e.target.value };
                          return { ...prev, stats: next };
                        })
                      }
                      placeholder="Label"
                      className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={0}
                        value={stat.value}
                        onChange={(e) =>
                          setDraft((prev) => {
                            const next = [...prev.stats];
                            next[idx] = { ...next[idx], value: Number(e.target.value || 0) };
                            return { ...prev, stats: next };
                          })
                        }
                        className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 font-mono text-sm text-white"
                      />
                      <input
                        type="text"
                        value={stat.suffix}
                        onChange={(e) =>
                          setDraft((prev) => {
                            const next = [...prev.stats];
                            next[idx] = { ...next[idx], suffix: e.target.value };
                            return { ...prev, stats: next };
                          })
                        }
                        placeholder="Suffix (+, %)"
                        className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-cyan-300"
                      />
                    </div>
                    <input
                      type="text"
                      value={stat.note}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const next = [...prev.stats];
                          next[idx] = { ...next[idx], note: e.target.value };
                          return { ...prev, stats: next };
                        })
                      }
                      placeholder="Subtitle note"
                      className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-slate-300"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: ABOUT, SKILLS & SERVICES */}
          {activeTab === 'aboutSkillsServices' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="font-display text-lg font-bold">About Me</h2>
                <input
                  type="text"
                  value={draft.about.title}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      about: { ...prev.about, title: e.target.value },
                    }))
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                />
                <textarea
                  rows={4}
                  value={draft.about.paragraphs.join('\n\n')}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      about: {
                        ...prev.about,
                        paragraphs: e.target.value
                          .split('\n\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-sm text-white"
                />
                <input
                  type="text"
                  value={draft.about.missionText}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      about: { ...prev.about, missionText: e.target.value },
                    }))
                  }
                  placeholder="Mission statement"
                  className="min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                />
              </div>

              <div className="space-y-4 border-t border-slate-800 pt-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold">Skills</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        skills: {
                          ...prev.skills,
                          items: [
                            ...prev.skills.items,
                            {
                              id: `skill-${Date.now()}`,
                              name: 'New Skill',
                              category: 'Digital',
                              level: 80,
                              description: 'Describe skill focus.',
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Skill
                  </button>
                </div>

                {draft.skills.items.map((sk, idx) => (
                  <div
                    key={sk.id}
                    className="grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:grid-cols-12"
                  >
                    <input
                      type="text"
                      value={sk.name}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const items = [...prev.skills.items];
                          items[idx] = { ...items[idx], name: e.target.value };
                          return { ...prev, skills: { ...prev.skills, items } };
                        })
                      }
                      className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white sm:col-span-5"
                    />
                    <input
                      type="text"
                      value={sk.category}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const items = [...prev.skills.items];
                          items[idx] = { ...items[idx], category: e.target.value };
                          return { ...prev, skills: { ...prev.skills, items } };
                        })
                      }
                      className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-slate-300 sm:col-span-4"
                    />
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={sk.level}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const items = [...prev.skills.items];
                          items[idx] = { ...items[idx], level: Number(e.target.value || 0) };
                          return { ...prev, skills: { ...prev.skills, items } };
                        })
                      }
                      className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 font-mono text-sm text-cyan-300 sm:col-span-2"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          skills: {
                            ...prev.skills,
                            items: prev.skills.items.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      className="inline-flex h-[38px] items-center justify-center rounded-lg border border-slate-700 text-slate-400 hover:text-red-400 sm:col-span-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="space-y-4 border-t border-slate-800 pt-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold">Services</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        services: {
                          ...prev.services,
                          items: [
                            ...prev.services.items,
                            {
                              id: `srv-${Date.now()}`,
                              number: `0${prev.services.items.length + 1}`,
                              title: 'New Service',
                              description: 'Service overview.',
                              highlights: ['Key deliverable'],
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Service
                  </button>
                </div>

                {draft.services.items.map((srv, idx) => (
                  <div
                    key={srv.id}
                    className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={srv.title}
                        onChange={(e) =>
                          setDraft((prev) => {
                            const items = [...prev.services.items];
                            items[idx] = { ...items[idx], title: e.target.value };
                            return { ...prev, services: { ...prev.services, items } };
                          })
                        }
                        className="min-h-[38px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            services: {
                              ...prev.services,
                              items: prev.services.items.filter((_, i) => i !== idx),
                            },
                          }))
                        }
                        className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-700 text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={srv.description}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const items = [...prev.services.items];
                          items[idx] = { ...items[idx], description: e.target.value };
                          return { ...prev, services: { ...prev.services, items } };
                        })
                      }
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-200"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: VIDEOS, GALLERY/SCREENSHOTS & AWARDS */}
          {activeTab === 'media' && (
            <div className="space-y-8">
              {/* Student Videos */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold">Student Video Reviews</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        videos: {
                          ...prev.videos,
                          items: [
                            ...prev.videos.items,
                            {
                              id: `vid-${Date.now()}`,
                              title: 'New Student Review',
                              studentName: 'Student Name',
                              cohort: 'Cohort 2026',
                              videoUrl: '',
                              summary: 'Review summary.',
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Video
                  </button>
                </div>

                {draft.videos.items.map((vid, idx) => (
                  <div
                    key={vid.id}
                    className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={vid.title}
                        onChange={(e) =>
                          setDraft((prev) => {
                            const items = [...prev.videos.items];
                            items[idx] = { ...items[idx], title: e.target.value };
                            return { ...prev, videos: { ...prev.videos, items } };
                          })
                        }
                        placeholder="Video Title"
                        className="min-h-[38px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            videos: {
                              ...prev.videos,
                              items: prev.videos.items.filter((_, i) => i !== idx),
                            },
                          }))
                        }
                        className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-700 text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={vid.studentName}
                        onChange={(e) =>
                          setDraft((prev) => {
                            const items = [...prev.videos.items];
                            items[idx] = { ...items[idx], studentName: e.target.value };
                            return { ...prev, videos: { ...prev.videos, items } };
                          })
                        }
                        placeholder="Student Name"
                        className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-white"
                      />
                      <input
                        type="url"
                        value={vid.videoUrl}
                        onChange={(e) =>
                          setDraft((prev) => {
                            const items = [...prev.videos.items];
                            items[idx] = { ...items[idx], videoUrl: e.target.value };
                            return { ...prev, videos: { ...prev.videos, items } };
                          })
                        }
                        placeholder="YouTube or MP4 URL"
                        className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-cyan-300"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Success Gallery & Income Screenshots */}
              <div className="space-y-4 border-t border-slate-800 pt-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold">
                    Gallery & Income Screenshots
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        gallery: {
                          ...prev.gallery,
                          items: [
                            ...prev.gallery.items,
                            {
                              id: `gal-${Date.now()}`,
                              title: 'New Screenshot / Sample',
                              caption: 'Add verified context here.',
                              imageUrl: '',
                              category: 'income',
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Screenshot
                  </button>
                </div>

                {draft.gallery.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          setDraft((prev) => {
                            const items = [...prev.gallery.items];
                            items[idx] = { ...items[idx], title: e.target.value };
                            return { ...prev, gallery: { ...prev.gallery, items } };
                          })
                        }
                        className="min-h-[38px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-white"
                      />
                      <select
                        value={item.category}
                        onChange={(e) =>
                          setDraft((prev) => {
                            const items = [...prev.gallery.items];
                            items[idx] = {
                              ...items[idx],
                              category: e.target.value === 'income' ? 'income' : 'success',
                            };
                            return { ...prev, gallery: { ...prev.gallery, items } };
                          })
                        }
                        className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-white"
                      >
                        <option value="success">Success Gallery</option>
                        <option value="income">Income Screenshot</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            gallery: {
                              ...prev.gallery,
                              items: prev.gallery.items.filter((_, i) => i !== idx),
                            },
                          }))
                        }
                        className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-700 text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={item.caption}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const items = [...prev.gallery.items];
                          items[idx] = { ...items[idx], caption: e.target.value };
                          return { ...prev, gallery: { ...prev.gallery, items } };
                        })
                      }
                      placeholder="Caption"
                      className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-slate-300"
                    />
                    <ImageUploadField
                      label="Upload Screenshot / Image"
                      value={item.imageUrl}
                      prefix="gallery"
                      authHeaders={authHeaders}
                      onChange={(url) =>
                        setDraft((prev) => {
                          const items = [...prev.gallery.items];
                          items[idx] = { ...items[idx], imageUrl: url };
                          return { ...prev, gallery: { ...prev.gallery, items } };
                        })
                      }
                    />
                  </div>
                ))}
              </div>

              {/* Awards */}
              <div className="space-y-4 border-t border-slate-800 pt-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold">Awards & Recognition</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        awards: {
                          ...prev.awards,
                          items: [
                            ...prev.awards.items,
                            {
                              id: `awd-${Date.now()}`,
                              title: 'New Award / Certificate',
                              issuer: 'Organization Name',
                              year: '2026',
                              description: 'Details of recognition.',
                              imageUrl: '',
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Award
                  </button>
                </div>

                {draft.awards.items.map((awd, idx) => (
                  <div
                    key={awd.id}
                    className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={awd.title}
                        onChange={(e) =>
                          setDraft((prev) => {
                            const items = [...prev.awards.items];
                            items[idx] = { ...items[idx], title: e.target.value };
                            return { ...prev, awards: { ...prev.awards, items } };
                          })
                        }
                        className="min-h-[38px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            awards: {
                              ...prev.awards,
                              items: prev.awards.items.filter((_, i) => i !== idx),
                            },
                          }))
                        }
                        className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-700 text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={awd.issuer}
                        onChange={(e) =>
                          setDraft((prev) => {
                            const items = [...prev.awards.items];
                            items[idx] = { ...items[idx], issuer: e.target.value };
                            return { ...prev, awards: { ...prev.awards, items } };
                          })
                        }
                        placeholder="Issuer"
                        className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={awd.year}
                        onChange={(e) =>
                          setDraft((prev) => {
                            const items = [...prev.awards.items];
                            items[idx] = { ...items[idx], year: e.target.value };
                            return { ...prev, awards: { ...prev.awards, items } };
                          })
                        }
                        placeholder="Year"
                        className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 font-mono text-xs text-white"
                      />
                    </div>
                    <ImageUploadField
                      label="Award Photograph"
                      value={awd.imageUrl}
                      prefix="award"
                      authHeaders={authHeaders}
                      onChange={(url) =>
                        setDraft((prev) => {
                          const items = [...prev.awards.items];
                          items[idx] = { ...items[idx], imageUrl: url };
                          return { ...prev, awards: { ...prev.awards, items } };
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: TEAM & TESTIMONIALS */}
          {activeTab === 'teamTestimonials' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold">My Team</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        team: {
                          ...prev.team,
                          items: [
                            ...prev.team.items,
                            {
                              id: `team-${Date.now()}`,
                              name: 'New Team Member',
                              role: 'Role Title',
                              bio: 'Short bio.',
                              photoUrl: '',
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Member
                  </button>
                </div>

                {draft.team.items.map((member, idx) => (
                  <div
                    key={member.id}
                    className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={member.name}
                        onChange={(e) =>
                          setDraft((prev) => {
                            const items = [...prev.team.items];
                            items[idx] = { ...items[idx], name: e.target.value };
                            return { ...prev, team: { ...prev.team, items } };
                          })
                        }
                        className="min-h-[38px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            team: {
                              ...prev.team,
                              items: prev.team.items.filter((_, i) => i !== idx),
                            },
                          }))
                        }
                        className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-700 text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={member.role}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const items = [...prev.team.items];
                          items[idx] = { ...items[idx], role: e.target.value };
                          return { ...prev, team: { ...prev.team, items } };
                        })
                      }
                      placeholder="Role"
                      className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-cyan-300"
                    />
                    <textarea
                      rows={2}
                      value={member.bio}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const items = [...prev.team.items];
                          items[idx] = { ...items[idx], bio: e.target.value };
                          return { ...prev, team: { ...prev.team, items } };
                        })
                      }
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-200"
                    />
                    <ImageUploadField
                      label="Member Photo"
                      value={member.photoUrl}
                      prefix="team"
                      authHeaders={authHeaders}
                      onChange={(url) =>
                        setDraft((prev) => {
                          const items = [...prev.team.items];
                          items[idx] = { ...items[idx], photoUrl: url };
                          return { ...prev, team: { ...prev.team, items } };
                        })
                      }
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-4 border-t border-slate-800 pt-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold">Student Testimonials</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        testimonials: {
                          ...prev.testimonials,
                          items: [
                            ...prev.testimonials.items,
                            {
                              id: `test-${Date.now()}`,
                              studentName: 'Student Name',
                              role: 'Batch / Course',
                              quote: 'Verified learner feedback.',
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Testimonial
                  </button>
                </div>

                {draft.testimonials.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item.studentName}
                        onChange={(e) =>
                          setDraft((prev) => {
                            const items = [...prev.testimonials.items];
                            items[idx] = { ...items[idx], studentName: e.target.value };
                            return { ...prev, testimonials: { ...prev.testimonials, items } };
                          })
                        }
                        className="min-h-[38px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            testimonials: {
                              ...prev.testimonials,
                              items: prev.testimonials.items.filter((_, i) => i !== idx),
                            },
                          }))
                        }
                        className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-700 text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={item.role}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const items = [...prev.testimonials.items];
                          items[idx] = { ...items[idx], role: e.target.value };
                          return { ...prev, testimonials: { ...prev.testimonials, items } };
                        })
                      }
                      className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-slate-300"
                    />
                    <textarea
                      rows={2}
                      value={item.quote}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const items = [...prev.testimonials.items];
                          items[idx] = { ...items[idx], quote: e.target.value };
                          return { ...prev, testimonials: { ...prev.testimonials, items } };
                        })
                      }
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-200"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 9: TRAINING PACKAGES */}
          {activeTab === 'packages' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Training Packages</h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      packages: {
                        ...prev.packages,
                        items: [
                          ...prev.packages.items,
                          {
                            id: `pkg-${Date.now()}`,
                            name: 'New Training Track',
                            duration: '4 Weeks',
                            fee: 'To Be Announced',
                            description: 'Track summary.',
                            features: ['Live guided practice'],
                          },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Package
                </button>
              </div>

              {draft.packages.items.map((pkg, idx) => (
                <div
                  key={pkg.id}
                  className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={pkg.name}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const items = [...prev.packages.items];
                          items[idx] = { ...items[idx], name: e.target.value };
                          return { ...prev, packages: { ...prev.packages, items } };
                        })
                      }
                      className="min-h-[38px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          packages: {
                            ...prev.packages,
                            items: prev.packages.items.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-700 text-slate-400 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={pkg.duration}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const items = [...prev.packages.items];
                          items[idx] = { ...items[idx], duration: e.target.value };
                          return { ...prev, packages: { ...prev.packages, items } };
                        })
                      }
                      placeholder="Duration"
                      className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={pkg.fee}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const items = [...prev.packages.items];
                          items[idx] = { ...items[idx], fee: e.target.value };
                          return { ...prev, packages: { ...prev.packages, items } };
                        })
                      }
                      placeholder="Fee"
                      className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-cyan-300"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={pkg.description}
                    onChange={(e) =>
                      setDraft((prev) => {
                        const items = [...prev.packages.items];
                        items[idx] = { ...items[idx], description: e.target.value };
                        return { ...prev, packages: { ...prev.packages, items } };
                      })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-200"
                  />
                  <input
                    type="text"
                    value={pkg.features.join(' | ')}
                    onChange={(e) =>
                      setDraft((prev) => {
                        const items = [...prev.packages.items];
                        items[idx] = {
                          ...items[idx],
                          features: e.target.value
                            .split('|')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        };
                        return { ...prev, packages: { ...prev.packages, items } };
                      })
                    }
                    placeholder="Features separated by |"
                    className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-slate-300"
                  />
                </div>
              ))}
            </div>
          )}

          {/* TAB 10: CONTACT & SOCIALS */}
          {activeTab === 'contact' && (
            <div className="space-y-6">
              <h2 className="font-display text-lg font-bold">
                Contact Info & Social Links
              </h2>
              <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4 text-xs text-cyan-200">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span>
                    Active WhatsApp Number:{' '}
                    <strong className="font-mono text-white">
                      {formatFullWhatsappNumber(draft.settings.whatsapp)}
                    </strong>{' '}
                    (managed centrally in Settings → WhatsApp Settings)
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('whatsappSettings')}
                    className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                  >
                    Open WhatsApp Settings
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Location / Session Format
                  </label>
                  <input
                    type="text"
                    value={draft.contact.location}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, location: e.target.value },
                      }))
                    }
                    className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={draft.contact.emailAddress}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, emailAddress: e.target.value },
                      }))
                    }
                    className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-300">Social Media Links</h3>
                {draft.contact.socials.map((soc, idx) => (
                  <div
                    key={soc.id}
                    className="grid grid-cols-1 gap-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3 sm:grid-cols-12"
                  >
                    <input
                      type="text"
                      value={soc.label}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const socials = [...prev.contact.socials];
                          socials[idx] = { ...socials[idx], label: e.target.value };
                          return { ...prev, contact: { ...prev.contact, socials } };
                        })
                      }
                      className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs font-semibold text-white sm:col-span-3"
                    />
                    <input
                      type="text"
                      value={soc.handle}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const socials = [...prev.contact.socials];
                          socials[idx] = { ...socials[idx], handle: e.target.value };
                          return { ...prev, contact: { ...prev.contact, socials } };
                        })
                      }
                      placeholder="Handle"
                      className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-slate-300 sm:col-span-4"
                    />
                    <input
                      type="url"
                      value={soc.url}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const socials = [...prev.contact.socials];
                          socials[idx] = { ...socials[idx], url: e.target.value };
                          return { ...prev, contact: { ...prev.contact, socials } };
                        })
                      }
                      placeholder="https://..."
                      className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-cyan-300 sm:col-span-5"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-3 border-t border-slate-800 pt-5">
                <label className="block text-xs font-semibold text-slate-300">
                  Footer Disclaimer Text
                </label>
                <textarea
                  rows={3}
                  value={draft.footer.disclaimerText}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      footer: { ...prev.footer, disclaimerText: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-xs text-slate-200"
                />
              </div>
            </div>
          )}

          {/* DEDICATED TAB: SETTINGS -> WHATSAPP SETTINGS */}
          {activeTab === 'whatsappSettings' && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold text-cyan-400">
                  Admin Dashboard → Settings → WhatsApp Settings
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-white">
                  WhatsApp Direct Chat Configuration
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  All public WhatsApp buttons (Floating Button, Hero CTA, Training Packages, Contact, and Footer) sync automatically with these settings.
                </p>
              </div>

              {waSaveMsg && (
                <div
                  role={waSaveState === 'error' ? 'alert' : 'status'}
                  className={`rounded-xl border px-4 py-3 text-xs ${
                    waSaveState === 'error'
                      ? 'border-red-400/40 bg-red-500/10 text-red-300'
                      : 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300'
                  }`}
                >
                  {waSaveMsg}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label
                    htmlFor="wa-country-select"
                    className="block text-xs font-semibold text-slate-300"
                  >
                    Country Code Selector
                  </label>
                  <select
                    id="wa-country-select"
                    value={
                      COUNTRY_CODE_OPTIONS.some(
                        (c) => c.code === draft.settings.whatsapp.countryCode
                      )
                        ? draft.settings.whatsapp.countryCode
                        : 'custom'
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val !== 'custom') {
                        setDraft((prev) => ({
                          ...prev,
                          settings: {
                            ...prev.settings,
                            whatsapp: { ...prev.settings.whatsapp, countryCode: val },
                          },
                        }));
                      }
                    }}
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {COUNTRY_CODE_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.label}
                      </option>
                    ))}
                    <option value="custom">Custom Country Code</option>
                  </select>

                  <input
                    type="text"
                    aria-label="Custom country code"
                    value={draft.settings.whatsapp.countryCode}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          whatsapp: {
                            ...prev.settings.whatsapp,
                            countryCode: e.target.value,
                          },
                        },
                      }))
                    }
                    placeholder="+977"
                    className="mt-2 min-h-[38px] w-full rounded-lg border border-slate-700 bg-slate-950 px-3 font-mono text-xs text-cyan-300"
                  />
                </div>

                <div className="sm:col-span-7">
                  <label
                    htmlFor="wa-phone-input"
                    className="block text-xs font-semibold text-slate-300"
                  >
                    WhatsApp Phone Number (digits only, without country code)
                  </label>
                  <input
                    id="wa-phone-input"
                    type="tel"
                    value={draft.settings.whatsapp.phoneNumber}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          whatsapp: {
                            ...prev.settings.whatsapp,
                            phoneNumber: e.target.value,
                          },
                        },
                      }))
                    }
                    placeholder="9825106255"
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 font-mono text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                  <p className="mt-2 text-xs text-slate-400">
                    Full Formatted Number:{' '}
                    <span className="font-mono font-semibold text-cyan-300">
                      {formatFullWhatsappNumber(draft.settings.whatsapp)}
                    </span>
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="wa-default-msg"
                  className="block text-xs font-semibold text-slate-300"
                >
                  Default Pre-Filled WhatsApp Message
                </label>
                <textarea
                  id="wa-default-msg"
                  rows={3}
                  value={draft.settings.whatsapp.defaultMessage}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        whatsapp: {
                          ...prev.settings.whatsapp,
                          defaultMessage: e.target.value,
                        },
                      },
                    }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              {/* Enable / Disable & Show / Hide Toggles */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Enable WhatsApp Floating Button
                    </p>
                    <p className="text-xs text-slate-400">
                      Master switch for floating direct-chat button
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draft.settings.whatsapp.enabled}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          whatsapp: {
                            ...prev.settings.whatsapp,
                            enabled: e.target.checked,
                          },
                        },
                      }))
                    }
                    className="h-4 w-4 accent-[#25D366]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-white">Show WhatsApp Button</p>
                    <p className="text-xs text-slate-400">
                      Toggle visibility on public pages
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draft.settings.whatsapp.visible}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          whatsapp: {
                            ...prev.settings.whatsapp,
                            visible: e.target.checked,
                          },
                        },
                      }))
                    }
                    className="h-4 w-4 accent-[#25D366]"
                  />
                </label>
              </div>

              {/* Save Button */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSaveWhatsappSettings}
                  disabled={waSaveState === 'saving'}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#25D366] px-6 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-[#1EBE5D] disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  <span>
                    {waSaveState === 'saving' ? 'Saving WhatsApp Settings...' : 'Save Changes'}
                  </span>
                </button>
              </div>

              {/* Live Preview Box */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
                <p className="text-xs font-semibold text-slate-300">
                  Preview WhatsApp Button & Generated Link
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <FloatingWhatsApp settings={draft.settings.whatsapp} previewMode />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-400">Generated Direct Chat URL:</p>
                    <code className="mt-1 block break-all rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-[11px] text-cyan-300">
                      {buildWhatsappUrl(draft.settings.whatsapp)}
                    </code>
                    {(!draft.settings.whatsapp.enabled || !draft.settings.whatsapp.visible) && (
                      <p className="mt-2 text-xs text-amber-300">
                        Currently hidden on public pages (Enable and Show must both be checked to display the floating button).
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 11: CONTACT INBOX */}
          {activeTab === 'messages' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Contact Messages Inbox</h2>
                <button
                  type="button"
                  onClick={() => void fetchProtectedData()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Refresh
                </button>
              </div>

              {messagesError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-red-300"
                >
                  {messagesError}
                </div>
              )}

              {messagesNotice && (
                <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                  {messagesNotice}
                </div>
              )}

              {loadingMessages ? (
                <p className="text-sm text-slate-400">Loading messages...</p>
              ) : messages.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center">
                  <Mail className="mx-auto h-8 w-8 text-slate-500" />
                  <p className="mt-2 text-sm font-medium text-slate-300">No messages yet</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Submissions from your Contact section will appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-xl border p-4 ${
                        msg.status === 'unread'
                          ? 'border-cyan-500/45 bg-cyan-500/5'
                          : 'border-slate-800 bg-slate-900/50'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-white">
                            {msg.name}{' '}
                            <span className="ml-2 text-xs font-normal text-cyan-300">
                              {msg.status === 'unread' ? 'Unread' : 'Read'}
                            </span>
                          </p>
                          <p className="text-xs text-slate-400">
                            {msg.email || 'No email'} · {msg.phone || 'No phone'} ·{' '}
                            {new Date(msg.createdAt).toLocaleString()}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleMessageStatus(
                                msg.id,
                                msg.status === 'unread' ? 'read' : 'unread'
                              )
                            }
                            className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-400/50"
                          >
                            {msg.status === 'unread' ? 'Mark Read' : 'Mark Unread'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(msg.id)}
                            aria-label="Delete message"
                            className="rounded-lg border border-slate-700 p-1.5 text-slate-400 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 text-xs font-semibold text-cyan-200">{msg.subject}</p>
                      <p className="mt-1 text-sm text-slate-200">{msg.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 12: SECURITY & ACCOUNT */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <h2 className="font-display text-lg font-bold">
                Change Username, Password & Recovery Key
              </h2>

              {authNotice && (
                <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
                  {authNotice}
                </div>
              )}
              {authError && (
                <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                  {authError}
                </div>
              )}

              <form onSubmit={handleUpdateCredentials} className="max-w-md space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    New Username
                  </label>
                  <input
                    type="text"
                    required
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder={adminUsername}
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    New Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      type={showNewPasswords ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 pr-10 text-sm text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPasswords((v) => !v)}
                      className="absolute inset-y-0 right-2 flex items-center px-2 text-slate-400"
                    >
                      {showNewPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Confirm New Password
                  </label>
                  <input
                    type={showNewPasswords ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-sm text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="min-h-[42px] rounded-xl bg-cyan-500 px-5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                >
                  {authSubmitting ? 'Updating...' : 'Update Username & Password'}
                </button>
              </form>

              <div className="border-t border-slate-800 pt-5">
                <p className="text-xs text-slate-300">
                  Generate a fresh 16-character recovery key for password resets:
                </p>
                <button
                  type="button"
                  onClick={handleRegenerateRecovery}
                  className="mt-2 inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>Generate New Recovery Key</span>
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
