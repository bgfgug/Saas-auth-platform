import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { verifyOtpSchema, type VerifyOtpInput } from '@/schemas/auth.schema';
import { useVerifyOtp, useResendOtp } from '@/hooks/useAuth';
import { Button, Input } from '@/components/common';
import { ShieldCheckIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

export default function VerifyOtpPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = (location.state as { email?: string })?.email || '';
  const purpose = (location.state as { purpose?: string })?.purpose || 'EMAIL_VERIFICATION';

  const verifyMutation = useVerifyOtp();
  const resendMutation = useResendOtp();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyOtpInput>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { email, purpose: purpose as VerifyOtpInput['purpose'] },
  });

  const onSubmit = (data: VerifyOtpInput) => {
    verifyMutation.mutate(data, {
      onSuccess: () => navigate('/login'),
    });
  };

  const handleResend = () => {
    resendMutation.mutate({ email, purpose });
  };

  return (
    <div>
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-primary-600/15 flex items-center justify-center">
          <ShieldCheckIcon className="h-8 w-8 text-primary-400" />
        </div>
        <h2 className="text-3xl font-bold text-surface-100">Verify your email</h2>
        <p className="text-surface-400 mt-2">
          We sent a 6-digit code to{' '}
          <span className="text-surface-200 font-medium">{email || 'your email'}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <input type="hidden" {...register('email')} />
        <input type="hidden" {...register('purpose')} />

        <Input
          label="Verification code"
          placeholder="123456"
          maxLength={6}
          error={errors.code?.message}
          className="text-center text-2xl tracking-[0.5em] font-mono"
          {...register('code')}
        />

        <Button
          type="submit"
          className="w-full"
          size="lg"
          isLoading={verifyMutation.isPending}
        >
          Verify email
        </Button>
      </form>

      <div className="mt-6 text-center">
        <button
          onClick={handleResend}
          disabled={resendMutation.isPending}
          className="text-sm text-primary-400 hover:text-primary-300 transition-colors inline-flex items-center gap-1.5"
        >
          <ArrowPathIcon className="h-3.5 w-3.5" />
          {resendMutation.isPending ? 'Sending...' : 'Resend code'}
        </button>
        <p className="mt-3 text-sm text-surface-500">
          <Link to="/login" className="text-surface-400 hover:text-surface-300 transition-colors">
            ← Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
