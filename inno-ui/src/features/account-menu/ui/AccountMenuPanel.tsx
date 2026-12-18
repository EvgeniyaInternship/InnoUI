import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { styled } from '@mui/material/styles';
import { Link } from 'react-router';
import { accountPath } from '@/shared/config/routes';

const AccountMenuCard = styled(Menu)(({ theme }) => ({
  '& .MuiPaper-root': {
    marginTop: theme.spacing(1),
    minWidth: theme.spacing(28),
  },
}));

type AccountMenuPanelProps = {
  anchor: HTMLElement | null;
  onClose: () => void;
  onLogout: () => void;
};

export function AccountMenuPanel({
  anchor,
  onClose,
  onLogout,
}: AccountMenuPanelProps) {
  const logOut = (): void => {
    onClose();
    onLogout();
  };
  return (
    <AccountMenuCard
      anchorEl={anchor}
      open={anchor !== null}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
    >
      <MenuItem onClick={onClose}>
        <ListItemIcon>
          <SettingsOutlinedIcon />
        </ListItemIcon>
        Settings
      </MenuItem>
      <MenuItem component={Link} to={accountPath} onClick={onClose}>
        <ListItemIcon>
          <PersonOutlinedIcon />
        </ListItemIcon>
        View profile
      </MenuItem>
      <MenuItem component={Link} to="/appointments" onClick={onClose}>
        <ListItemIcon>
          <CalendarMonthOutlinedIcon />
        </ListItemIcon>
        Appointments
      </MenuItem>
      <Divider />
      <MenuItem onClick={logOut}>
        <ListItemIcon>
          <LogoutOutlinedIcon />
        </ListItemIcon>
        Log out
      </MenuItem>
    </AccountMenuCard>
  );
}
