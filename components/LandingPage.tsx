
import React, { useState } from 'react';
import { User } from '../types';
import { loginUser, registerUser } from '../services/storage';

interface Props {
  onLogin: (user: User) => void;
}

const LandingPage: React.FC<Props> = ({ onLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
        setError("Please fill in all required fields.");
        return;
    }

    if (isSignUp && !name) {
        setError("Name is required for sign up.");
        return;
    }
    
    setIsLoading(true);

    // Mock network delay
    setTimeout(() => {
        if (isSignUp) {
            const newUser: User = { 
                id: email, 
                email, 
                name,
                company,
                position,
                phone
            };
            const success = registerUser(newUser, password);
            if (success) {
                onLogin(newUser);
            } else {
                setError("Email already registered. Please log in.");
            }
        } else {
            const user = loginUser(email, password);
            if (user) {
                onLogin(user);
            } else {
                setError("Invalid email or password.");
            }
        }
        setIsLoading(false);
    }, 800);
  };

  const toggleMode = () => {
      setIsSignUp(!isSignUp);
      setError('');
      // Reset fields
      setName('');
      setCompany('');
      setPosition('');
      setPhone('');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 to-violet-800 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 bg-white rounded-2xl shadow-2xl overflow-hidden min-h-[600px]">
        
        {/* Left Side: Brand & Value */}
        <div className="p-10 flex flex-col justify-center bg-slate-50 border-r border-slate-100 order-2 md:order-1">
          <div className="mb-6">
             <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center mb-4">
               <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
             </div>
             <h1 className="text-4xl font-bold text-slate-900 mb-2">RecruitAI</h1>
             <p className="text-xl text-slate-600 font-light">The Intelligent Hiring Agent</p>
          </div>
          <div className="space-y-4">
            <div className="flex items-center space-x-3 text-slate-700">
               <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
               <span>Automated Resume Screening</span>
            </div>
            <div className="flex items-center space-x-3 text-slate-700">
               <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
               <span>Active Clarification Agent</span>
            </div>
            <div className="flex items-center space-x-3 text-slate-700">
               <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
               <span>Interview Question Generator</span>
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="p-8 md:p-10 flex flex-col justify-center order-1 md:order-2 overflow-y-auto max-h-[90vh]">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">{isSignUp ? 'Create your account' : 'Welcome Back'}</h2>
          <p className="text-sm text-slate-500 mb-6">{isSignUp ? 'Get started for free. No credit card required.' : 'Please sign in to continue.'}</p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {isSignUp && (
                <>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Full Name *</label>
                        <input
                            data-testid="input-name"
                            type="text"
                            required={isSignUp}
                            className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="John Doe"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Company</label>
                            <input
                                data-testid="input-company"
                                type="text"
                                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="Acme Inc."
                                value={company}
                                onChange={(e) => setCompany(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Position</label>
                            <input
                                data-testid="input-position"
                                type="text"
                                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="Recruiter"
                                value={position}
                                onChange={(e) => setPosition(e.target.value)}
                            />
                        </div>
                    </div>
                </>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Email Address *</label>
              <input
                data-testid="input-email"
                type="email"
                required
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Password *</label>
              <input
                data-testid="input-password"
                type="password"
                required
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {isSignUp && (
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Phone Number</label>
                    <input
                        data-testid="input-phone"
                        type="tel"
                        className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        placeholder="+1 (555) 000-0000"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                    />
                </div>
            )}

            {error && <p className="text-sm text-red-600 font-medium bg-red-50 p-2 rounded">{error}</p>}

            <button
              data-testid="btn-submit"
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-700 transition flex items-center justify-center"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                isSignUp ? "Create Account" : "Sign In"
              )}
            </button>
            <div className="text-center pt-2">
                <button
                    type="button"
                    onClick={toggleMode}
                    className="text-sm text-slate-600 hover:text-indigo-600 font-medium transition"
                >
                    {isSignUp 
                        ? "Already have an account? Sign In" 
                        : "Don't have an account? Sign Up Free"
                    }
                </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
};

export default LandingPage;
