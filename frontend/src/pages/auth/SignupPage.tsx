import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { signupSchema, type SignupInput } from '@/schemas/auth.schema';
import { useSignup } from '@/hooks/useAuth';
import { Button, Input } from '@/components/common';
import { UserPlusIcon } from '@heroicons/react/24/outline';

export default function SignupPage() {
  const navigate = useNavigate();
  const signupMutation = useSignup();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = (data: SignupInput) => {
    signupMutation.mutate(data, {
      onSuccess: () => navigate('/verify-otp', { state: { email: data.email, purpose: 'EMAIL_VERIFICATION' } }),
    });
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-surface-100">Create an account</h2>
        <p className="text-surface-400 mt-2">Start your secure journey today</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="First name"
            placeholder="John"
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <Input
            label="Last name"
            placeholder="Doe"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>

        <Input
          label="Email"
          type="email"
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          hint="Min 8 chars, uppercase, lowercase, number, special char"
          error={errors.password?.message}
          {...register('password')}
        />

        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            {...register('agreementAccepted')}
            className="mt-1 h-4 w-4 rounded border-surface-600 bg-surface-800 text-primary-500 focus:ring-primary-500"
          />
          <span className="text-sm text-surface-400">
            I agree to the{' '}
            <span className="text-primary-400 hover:underline">Terms of Service</span> and{' '}
            <span className="text-primary-400 hover:underline">Privacy Policy</span>
          </span>
        </label>
        {errors.agreementAccepted && (
          <p className="text-xs text-danger-400">{errors.agreementAccepted.message}</p>
        )}

        <Button
          type="submit"
          className="w-full"
          size="lg"
          isLoading={signupMutation.isPending}
          icon={<UserPlusIcon className="h-4.5 w-4.5" />}
        >
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-surface-500">
        Already have an account?{' '}
        <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
          Sign in
        </Link>
      </p>
    </div>
  );
}
