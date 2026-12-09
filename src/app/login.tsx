import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';

import { ScreenLayout } from '@/components/layout/ScreenLayout';
import { useAuth } from '@/context/AuthContext';
import { LoginForm } from '@/features/auth/components/LoginForm';

export default function LoginScreen() {
  const router = useRouter();
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();
  const { isAuthenticated } = useAuth();

  if (isAuthenticated && redirect !== '/checkout' && redirect !== '/orders') {
    return <Redirect href="/profile" />;
  }

  const handleSuccess = () => {
    if (redirect === '/checkout') {
      router.replace('/checkout');
    } else if (redirect === '/orders') {
      router.replace('/orders');
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/profile');
    }
  };

  return (
    <ScreenLayout title="Sign In" showBack edges={['top', 'bottom']}>
      <LoginForm onSuccess={handleSuccess} />
    </ScreenLayout>
  );
}
