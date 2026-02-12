import { Link } from 'react-router-dom';
import { Button, Input } from '@/components/common';
import { EnvelopeIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Will integrate with backend forgot-password endpoint
    setSent(true);
  };

  if (sent) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-accent-500/15 flex items-center justify-center">
          <EnvelopeIcon className="h-8 w-8 text-accent-400" />
        </div>
        <h2 className="text-3xl font-bold text-surface-100">Check your email</h2>
        <p className="text-surface-400 mt-3 max-w-sm mx-auto">
          If an account exists for <span className="text-surface-200 font-medium">{email}</span>,
          we've sent password reset instructions.
        </p>
        <Link
          to="/login"
          className="mt-6 inline-block text-sm text-primary-400 hover:text-primary-300 transition-colors"
        >
          ← Back to login
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-surface-100">Reset password</h2>
        <p className="text-surface-400 mt-2">
          Enter your email and we'll send you reset instructions
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Email"
          type="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Button type="submit" className="w-full" size="lg">
          Send reset link
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-surface-500">
        <Link to="/login" className="text-surface-400 hover:text-surface-300 transition-colors">
          ← Back to login
        </Link>
      </p>
    </div>
  );
}
