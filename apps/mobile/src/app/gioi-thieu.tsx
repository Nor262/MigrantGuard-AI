import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { EVIDENCE, LAW, PAYSLIP, SUPPORT } from '../ui/art';
import { Art, AuthFrame, Dots, PrimaryButton } from '../ui/auth';

const SLIDES = [
  [
    'Giữ bằng chứng ở một nơi',
    'Hợp đồng, phiếu lương và tin nhắn được lưu và niêm phong theo thời gian.',
    EVIDENCE,
    '#E8F1FC',
  ],
  [
    'Kiểm tra lương trong vài giây',
    'Đối chiếu giờ làm và phiếu lương với luật nơi bạn làm việc.',
    PAYSLIP,
    '#F3EEFA',
  ],
  [
    'Luật rõ ràng, có nguồn',
    'Mỗi điều đều ghi nguồn và ngày cập nhật. Thiếu dữ liệu thì báo rõ.',
    LAW,
    '#FDEFF3',
  ],
  [
    'Có người đồng hành khi cần',
    'Chia sẻ đúng phần bạn chọn cho chuyên viên và thu hồi bất cứ lúc nào.',
    SUPPORT,
    '#E6F6EF',
  ],
] as const;

export default function Onboarding() {
  const router = useRouter();
  const [page, setPage] = useState(0);
  const { height } = useWindowDimensions();
  const [title, text, art, tint] = SLIDES[page]!;
  const last = page === SLIDES.length - 1;
  const done = () => router.replace('/ngon-ngu');
  return (
    <AuthFrame
      onBack={page > 0 ? () => setPage(page - 1) : undefined}
      onSkip={done}
      center
      title={title}
      hint={text}
      footer={
        <>
          <Dots count={SLIDES.length} at={page} />
          <PrimaryButton
            label={last ? 'Bắt đầu' : 'Tiếp theo'}
            onPress={() => (last ? done() : setPage(page + 1))}
          />
        </>
      }
    >
      <Art xml={art} tint={tint} height={Math.min(330, height * 0.4)} />
    </AuthFrame>
  );
}
