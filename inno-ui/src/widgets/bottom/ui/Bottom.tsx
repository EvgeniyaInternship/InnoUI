import { isMockApiEnabled } from '@/shared/api/mock/api-mode';
import {
  FooterBrand,
  FooterInner,
  FooterNote,
  FooterRoot,
} from './Bottom.styles';

export function Bottom() {
  const usesSampleData = isMockApiEnabled();
  return (
    <FooterRoot>
      <FooterInner>
        <FooterBrand variant="body2">Clinic</FooterBrand>
        <FooterNote variant="body2">
          {usesSampleData
            ? 'Sample clinic data.'
            : 'We care about your health.'}
        </FooterNote>
      </FooterInner>
    </FooterRoot>
  );
}
