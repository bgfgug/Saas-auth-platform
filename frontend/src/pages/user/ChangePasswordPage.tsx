import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { changePasswordSchema, type ChangePasswordInput } from '@/schemas/user.schema';
import { useChangePassword } from '@/hooks/useUser';
import { Button, Input, Card } from '@/components/common';
import { KeyIcon } from '@heroicons/react/24/outline';

export default function ChangePasswordPage() {
  const mutation = useChangePassword();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = (data: ChangePasswordInput) => {
    mutation.mutate(data, { onSuccess: () => reset() });
  };

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-100">Change Password</h1>
        <p className="text-surface-400 mt-1">Update your password regularly for security</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Current password"
            type="password"
            placeholder="••••••••"
            error={errors.currentPassword?.message}
            {...register('currentPassword')}
          />

          <Input
            label="New password"
            type="password"
            placeholder="••••••••"
            hint="Min 8 chars, uppercase, lowercase, number, special char"
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />

          <Button
            type="submit"
            isLoading={mutation.isPending}
            icon={<KeyIcon className="h-4.5 w-4.5" />}
          >
            Update password
          </Button>
        </form>
      </Card>
    </div>
  );
}
