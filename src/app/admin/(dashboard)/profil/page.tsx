import { Metadata } from 'next';
import ProfileForm from './profile-form';
import { getAdminProfile } from '@/modules/profile/actions';

export const metadata: Metadata = {
  title: 'Profil — Administration',
};

export default async function ProfilPage() {
  const profile = await getAdminProfile();

  const defaultValues = {
    fullName: profile?.fullName ?? '',
    title: profile?.title ?? '',
    email: profile?.email ?? '',
    phone: profile?.phone ?? '',
    location: profile?.location ?? '',
    bio: profile?.bio ?? '',
    summary: profile?.summary ?? '',
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Profil</h1>
      <ProfileForm defaultValues={defaultValues} />
    </div>
  );
}
