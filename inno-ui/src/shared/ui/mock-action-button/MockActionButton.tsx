import { lazy, Suspense, useState } from 'react';
import type { ReactNode } from 'react';
import { useMockNotice } from '@/shared/lib/use-mock-notice';
import {
  ActionCard,
  ActionIcon,
  ActionText,
  ActionTitle,
} from './MockActionButton.styles';

const MockNotice = lazy(() =>
  import('@/shared/ui/mock-notice/MockNotice').then((module) => ({
    default: module.MockNotice,
  })),
);

type MockActionButtonProps = {
  label: string;
  description: string;
  notice: string;
  icon: ReactNode;
};

export function MockActionButton({
  label,
  description,
  notice,
  icon,
}: MockActionButtonProps) {
  const { isOpen, openNotice, closeNotice } = useMockNotice();
  const [hasOpened, setHasOpened] = useState(false);
  const showNotice = (): void => {
    setHasOpened(true);
    openNotice();
  };
  return (
    <>
      <ActionCard onClick={showNotice}>
        <ActionIcon>{icon}</ActionIcon>
        <ActionTitle>{label}</ActionTitle>
        <ActionText>{description}</ActionText>
      </ActionCard>
      {hasOpened ? (
        <Suspense fallback={null}>
          <MockNotice open={isOpen} message={notice} onClose={closeNotice} />
        </Suspense>
      ) : null}
    </>
  );
}
