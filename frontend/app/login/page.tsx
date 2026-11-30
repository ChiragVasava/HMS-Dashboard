'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Hospital } from 'lucide-react';
import { api } from '@/lib/api';
import { isMockMode } from '@/lib/mockProvider';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isMockMode()) {
        // Mock login — accept any credentials
        await new Promise((r) => setTimeout(r, 600));
        router.push('/dashboard');
        return;
      }
      const res = await api.auth.login(email, password);
      if (res.access_token) {
        // Store token for the backend integration agent to wire up
        sessionStorage.setItem('hms_token', res.access_token);
        router.push('/dashboard');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: '#EEF2F7' }}
    >
      {/* Card */}
      <div
        className="bg-white w-full max-w-[440px] mx-4"
        style={{
          borderRadius: '18px',
          padding: '40px 36px',
          boxShadow: '0px 4px 24px rgba(31,109,178,0.08)',
          border: '1px solid #E2E8F0',
        }}
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="flex items-center justify-center mb-3"
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              background: '#172554',
            }}
          >
            <Hospital size={28} color="#FFFFFF" />
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-manrope), Manrope, sans-serif',
              fontWeight: 800,
              fontSize: '22px',
              color: '#0F172A',
              letterSpacing: '-0.3px',
            }}
          >
            HMS 360
          </h1>
          <p style={{ fontSize: '13px', color: '#475569', marginTop: '2px' }}>
            Hospital Management System
          </p>
        </div>

        {/* Title */}
        <h2
          className="text-center mb-1"
          style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A' }}
        >
          Welcome back
        </h2>
        <p className="text-center mb-7" style={{ fontSize: '14px', color: '#475569' }}>
          Sign in to your account
        </p>

        {/* Mock mode banner */}
        {isMockMode() && (
          <div
            className="mb-5 px-3 py-2 rounded text-center"
            style={{
              background: '#FEF0E6',
              border: '1px solid #E65100',
              color: '#E65100',
              fontSize: '12px',
              fontWeight: 500,
            }}
          >
            🟠 Mock mode active — any credentials are accepted
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="email"
              style={{ fontSize: '13px', fontWeight: 500, color: '#334155' }}
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@hospital.com"
              style={{
                height: '42px',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                padding: '0 12px',
                fontSize: '14px',
                color: '#0F172A',
                outline: 'none',
                transition: 'border-color 0.15s',
                width: '100%',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#1F6DB2')}
              onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="password"
              style={{ fontSize: '13px', fontWeight: 500, color: '#334155' }}
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  height: '42px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  padding: '0 40px 0 12px',
                  fontSize: '14px',
                  color: '#0F172A',
                  outline: 'none',
                  transition: 'border-color 0.15s',
                  width: '100%',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#1F6DB2')}
                onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#94A3B8',
                  display: 'flex',
                  alignItems: 'center',
                }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div
              className="px-3 py-2 rounded"
              style={{
                background: '#FBECEA',
                border: '1px solid #B71C1C',
                color: '#B71C1C',
                fontSize: '13px',
              }}
            >
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              height: '44px',
              borderRadius: '8px',
              background: loading ? '#93B4D3' : '#1F6DB2',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 600,
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background 0.15s',
              marginTop: '4px',
              width: '100%',
            }}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="text-center mt-6" style={{ fontSize: '12px', color: '#94A3B8' }}>
          HMS 360 — Hospital Management System &copy; 2025
        </p>
      </div>
    </div>
  );
}
