import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import DateRangeOutlinedIcon from '@mui/icons-material/DateRangeOutlined';
import { Link } from 'react-router';
import { useClinicSession } from '@/shared/session/clinic-session';
import { accountRole } from '@/entities/account';
import Typography from '@mui/material/Typography';
import { ChatWithReceptionistButton } from '@/features/chat-with-receptionist/ui/ChatWithReceptionistButton';
import { ChooseDoctorButton } from '@/features/choose-doctor/ui/ChooseDoctorButton';
import { ChooseServiceButton } from '@/features/choose-service/ui/ChooseServiceButton';
import {
  ActionCard,
  ActionIcon,
  ActionText,
  ActionTitle,
} from '@/shared/ui/mock-action-button/MockActionButton.styles';
import { ActionGrid, Section, SectionIntro, SectionLead } from './Body.styles';

export function Body() {
  const { account } = useClinicSession();
  const staff =
    account?.role === accountRole.admin ||
    account?.role === accountRole.receptionist;
  if (staff) {
    const admin = account.role === accountRole.admin;
    return (
      <Section>
        <SectionIntro>
          <Typography variant="h4" component="h1">
            {admin ? 'Administrator panel' : 'Receptionist panel'}
          </Typography>
          <SectionLead>
            Manage clinic appointments and doctors' working hours.
          </SectionLead>
        </SectionIntro>
        <ActionGrid>
          <ActionCard component={Link} to="/appointments">
            <ActionIcon>
              <CalendarMonthOutlinedIcon />
            </ActionIcon>
            <ActionTitle>View appointments</ActionTitle>
            <ActionText>
              {admin
                ? 'Manage bookings, statuses, and appointment results.'
                : 'Manage bookings, statuses, and rescheduling.'}
            </ActionText>
          </ActionCard>
          <ActionCard component={Link} to="/doctor-schedules">
            <ActionIcon>
              <DateRangeOutlinedIcon />
            </ActionIcon>
            <ActionTitle>View doctor schedules</ActionTitle>
            <ActionText>Review and edit doctors' working hours.</ActionText>
          </ActionCard>
        </ActionGrid>
        {admin && (
          <Stack spacing={2}>
            <Typography variant="h5" component="h2">
              Clinic catalog
            </Typography>
            <ActionGrid>
              <ChooseDoctorButton />
              <ChooseServiceButton />
              <ChatWithReceptionistButton />
            </ActionGrid>
          </Stack>
        )}
      </Section>
    );
  }
  return (
    <Section>
      <SectionIntro>
        <Typography variant="h4" component="h1">
          How can we help?
        </Typography>
        <SectionLead>
          Start with choosing a doctor, a service, or chatting with
          receptionist.
        </SectionLead>
      </SectionIntro>
      {account && (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Button
            component={Link}
            to="/appointments"
            variant="contained"
            startIcon={<CalendarMonthOutlinedIcon />}
          >
            View appointments
          </Button>
        </Stack>
      )}
      <ActionGrid>
        <ChooseDoctorButton />
        <ChooseServiceButton />
        <ChatWithReceptionistButton />
      </ActionGrid>
    </Section>
  );
}
