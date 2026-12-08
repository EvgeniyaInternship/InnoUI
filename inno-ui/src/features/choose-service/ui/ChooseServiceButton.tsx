import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import { Link } from 'react-router';
import { servicesPath } from '@/shared/config/routes';
import {
  ActionCard,
  ActionIcon,
  ActionText,
  ActionTitle,
} from '@/shared/ui/mock-action-button/MockActionButton.styles';

export function ChooseServiceButton() {
  return (
    <ActionCard component={Link} to={servicesPath}>
      <ActionIcon>
        <AssignmentOutlinedIcon />
      </ActionIcon>
      <ActionTitle>Choose service</ActionTitle>
      <ActionText>Pick what you need.</ActionText>
    </ActionCard>
  );
}
