import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useProfile, useUpdateProfile } from '@/hooks/useUser';
import { updateProfileSchema, type UpdateProfileInput } from '@/schemas/user.schema';
import { Button, Input, Card, ErrorBanner, TableSkeleton, Badge } from '@/components/common';
import { PencilSquareIcon } from '@heroicons/react/24/outline';
import { useEffect, useState } from 'react';

export default function ProfilePage() {
  const { data: profile, isLoading, error, refetch } = useProfile();
  const updateMutation = useUpdateProfile();
  const [editing, setEditing] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
  });

  useEffect(() => {
    if (profile) {
      reset({ firstName: profile.firstName, lastName: profile.lastName });
    }
  }, [profile, reset]);

  if (isLoading) return <TableSkeleton rows={4} />;
  if (error) return <ErrorBanner message="Failed to load profile" onRetry={() => refetch()} />;
  if (!profile) return null;

  const onSubmit = (data: UpdateProfileInput) => {
    updateMutation.mutate(data, {
      onSuccess: () => setEditing(false),
    });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-surface-100">Profile</h1>
        <p className="text-surface-400 mt-1">Manage your account information</p>
      </div>

      <Card>
        <div className="flex items-center gap-4 mb-6">
          <div className="h-16 w-16 rounded-2xl bg-primary-600/20 flex items-center justify-center text-primary-400 text-xl font-bold">
            {profile.firstName[0]}{profile.lastName[0]}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-surface-100">
              {profile.firstName} {profile.lastName}
            </h2>
            <p className="text-sm text-surface-400">{profile.email}</p>
            <div className="flex gap-2 mt-1">
              {profile.isEmailVerified && <Badge variant="success">Verified</Badge>}
              {profile.roles.map((r) => (
                <Badge key={r} variant="info">{r}</Badge>
              ))}
            </div>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input label="First name" error={errors.firstName?.message} {...register('firstName')} />
              <Input label="Last name" error={errors.lastName?.message} {...register('lastName')} />
            </div>
            <div className="flex gap-2">
              <Button type="submit" isLoading={updateMutation.isPending}>Save</Button>
              <Button type="button" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-surface-400">Member since</span>
              <span className="text-surface-200">{new Date(profile.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-surface-400">Last login</span>
              <span className="text-surface-200">
                {profile.lastLoginAt ? new Date(profile.lastLoginAt).toLocaleString() : 'Never'}
              </span>
            </div>
            <Button
              variant="secondary"
              size="sm"
              icon={<PencilSquareIcon className="h-4 w-4" />}
              onClick={() => setEditing(true)}
            >
              Edit profile
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
