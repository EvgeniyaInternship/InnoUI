import MedicalServicesOutlinedIcon from '@mui/icons-material/MedicalServicesOutlined';
import { Link } from 'react-router';
import { doctorsPath } from '@/shared/config/routes';
import {
  ActionCard,
  ActionIcon,
  ActionText,
  ActionTitle,
} from '@/shared/ui/mock-action-button/MockActionButton.styles';

export function ChooseDoctorButton() {
  return (
    <ActionCard component={Link} to={doctorsPath}>
      <ActionIcon>
        <MedicalServicesOutlinedIcon />
      </ActionIcon>
      <ActionTitle>Choose doctor</ActionTitle>
      <ActionText>See who is available.</ActionText>
    </ActionCard>
  );
}
