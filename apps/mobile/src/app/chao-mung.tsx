import { useRouter } from 'expo-router';
import { useWindowDimensions } from 'react-native';
import { usePortal } from '../portal/store';
import { WELCOME } from '../ui/art';
import { Art, AuthFrame, PrimaryButton, SecondaryButton } from '../ui/auth';

export default function Welcome() {
  const router = useRouter();
  const { ctx } = usePortal();
  const { height } = useWindowDimensions();
  const go = (path: '/dang-nhap' | '/dang-ky') => {
    ctx.db.update('settings', 'settings', { onboarded: true });
    router.push(path);
  };
  return (
    <AuthFrame
      center
      title="Chào mừng bạn"
      hint="Tạo tài khoản hoặc đăng nhập để chuyên viên hỗ trợ bạn."
      footer={
        <>
          <PrimaryButton label="Tạo tài khoản" onPress={() => go('/dang-ky')} />
          <SecondaryButton label="Đăng nhập" onPress={() => go('/dang-nhap')} />
        </>
      }
    >
      <Art xml={WELCOME} tint="#E8F1FC" height={Math.min(300, height * 0.38)} />
    </AuthFrame>
  );
}
