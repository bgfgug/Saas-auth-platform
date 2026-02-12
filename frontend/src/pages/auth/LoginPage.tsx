import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { loginSchema, type LoginInput } from '@/schemas/auth.schema';
import { useLogin } from '@/hooks/useAuth';
import { Button, Input } from '@/components/common';
import { LockClosedIcon } from '@heroicons/react/24/outline';

export default function LoginPage() {
  const navigate = useNavigate();
  const loginMutation = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginInput) => {
    loginMutation.mutate(data, {
      onSuccess: () => navigate('/dashboard'),
    });
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-surface-100">Welcome back</h2>
        <p className="text-surface-400 mt-2">Sign in to your account to continue</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
          error={errors.password?.message}
          {...register('password')}
        />

        <Button
          type="submit"
          className="w-full"
          size="lg"
          isLoading={loginMutation.isPending}
          icon={<LockClosedIcon className="h-4.5 w-4.5" />}
        >
          Sign in
        </Button>
      </form>

      <div className="mt-6 text-center space-y-2">
        <Link
          to="/forgot-password"
          className="text-sm text-primary-400 hover:text-primary-300 transition-colors"
        >
          Forgot your password?
        </Link>
        <p className="text-sm text-surface-500">
          Don't have an account?{' '}
          <Link to="/signup" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
