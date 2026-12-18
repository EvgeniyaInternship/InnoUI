import { lazy, Suspense, useState } from 'react';
import { formatAccountLabel } from '@/entities/account/label';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import { AccountButton } from './AccountMenu.styles';

const AccountMenuPanel = lazy(() =>
  import('./AccountMenuPanel').then((module) => ({
    default: module.AccountMenuPanel,
  })),
);

type AccountMenuProps = {
  account: SignedInAccount;
  onLogout: () => void;
};

export function AccountMenu({ account, onLogout }: AccountMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [hasOpened, setHasOpened] = useState(false);
  const openMenu = (target: HTMLElement): void => {
    setHasOpened(true);
    setAnchor(target);
  };
  return (
    <>
      <AccountButton
        variant="outlined"
        aria-haspopup="true"
        aria-expanded={anchor !== null}
        onClick={(event) => openMenu(event.currentTarget)}
        onFocus={() => setHasOpened(true)}
        onPointerEnter={() => setHasOpened(true)}
      >
        {formatAccountLabel(account)}
      </AccountButton>
      {hasOpened ? (
        <Suspense fallback={null}>
          <AccountMenuPanel
            anchor={anchor}
            onClose={() => setAnchor(null)}
            onLogout={onLogout}
          />
        </Suspense>
      ) : null}
    </>
  );
}
