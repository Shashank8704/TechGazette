import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Lock, Mail, User as UserIcon, LogOut, CheckCircle2, Cloud, ShieldCheck } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { user, signInWithGoogle, signInWithEmail, signUpWithEmail, logout } = useAuth();
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        if (!name.trim()) throw new Error('Please enter your full name');
        await signUpWithEmail(email, password, name);
      } else {
        await signInWithEmail(email, password);
      }
      onClose();
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
      <div className="relative w-full max-w-md bg-[#F8F7F2] text-[#1a1a1a] border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-black bg-black px-6 py-4 text-[#F8F7F2]">
          <div className="flex items-center gap-2">
            <Cloud className="h-5 w-5 text-[#F8F7F2]" />
            <h2 className="font-serif text-lg font-black italic">
              Firebase Account & Cloud Sync
            </h2>
          </div>
          <button onClick={onClose} className="p-1 text-white hover:bg-[#333]">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {user ? (
            /* Logged in state */
            <div className="space-y-4">
              <div className="bg-white border border-black p-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center bg-black text-[#F8F7F2] font-mono font-bold text-lg">
                    {user.displayName ? user.displayName[0].toUpperCase() : user.email ? user.email[0].toUpperCase() : 'U'}
                  </div>
                  <div>
                    <h3 className="font-serif text-base font-black">{user.displayName || 'ECE/IT Candidate'}</h3>
                    <p className="text-xs font-mono text-slate-600">{user.email}</p>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-black/20 flex items-center gap-2 text-xs font-mono text-green-900 font-bold">
                  <CheckCircle2 className="h-4 w-4 text-green-700" />
                  <span>Cloud Database Synced (Firestore Active)</span>
                </div>
              </div>

              <div className="bg-amber-50 border border-black p-3 text-xs font-mono text-slate-800">
                <div className="flex items-center gap-1.5 font-bold mb-1">
                  <ShieldCheck className="h-4 w-4 text-slate-900" />
                  <span>Your preferences, saved jobs, and bookmarked news are securely synced across devices in real time.</span>
                </div>
              </div>

              <button
                onClick={async () => {
                  await logout();
                  onClose();
                }}
                className="w-full flex items-center justify-center gap-2 bg-black text-[#F8F7F2] border border-black py-2.5 text-xs font-mono font-bold uppercase tracking-wider hover:bg-[#333]"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            /* Logged out state */
            <div className="space-y-4">
              <div className="text-center">
                <p className="font-serif text-base font-black italic">
                  {isSignUp ? 'Create your Candidate Account' : 'Sign In to Sync Job Matches'}
                </p>
                <p className="text-xs font-mono text-slate-600 mt-0.5">
                  Save job listings, customize skill matrices, and sync preferences across all devices.
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-800 p-2.5 text-xs font-mono font-bold text-red-900">
                  {error}
                </div>
              )}

              {/* Google OAuth Button */}
              <button
                onClick={handleGoogleSignIn}
                disabled={loading}
                type="button"
                className="w-full flex items-center justify-center gap-3 bg-white text-black border border-black py-2.5 px-4 text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:bg-[#f1f0ea] disabled:opacity-50 transition-all"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="flex items-center my-3">
                <div className="flex-1 border-t border-black/30"></div>
                <span className="px-3 text-[10px] font-mono font-bold uppercase text-slate-500">OR WITH EMAIL</span>
                <div className="flex-1 border-t border-black/30"></div>
              </div>

              {/* Email Form */}
              <form onSubmit={handleSubmit} className="space-y-3">
                {isSignUp && (
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-black mb-1">Full Name</label>
                    <div className="relative">
                      <UserIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="e.g. Rahul Verma"
                        className="w-full bg-white text-black border border-black pl-9 pr-3 py-1.5 text-xs font-mono focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-black mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-white text-black border border-black pl-9 pr-3 py-1.5 text-xs font-mono focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-black mb-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white text-black border border-black pl-9 pr-3 py-1.5 text-xs font-mono focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-black text-[#F8F7F2] border border-black py-2.5 text-xs font-mono font-bold uppercase tracking-wider hover:bg-[#333] disabled:opacity-50 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
                >
                  {loading ? 'Authenticating...' : isSignUp ? 'Create Account' : 'Sign In'}
                </button>
              </form>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setError('');
                  }}
                  className="text-xs font-mono font-bold underline text-black hover:text-slate-700"
                >
                  {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
