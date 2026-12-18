import { useState } from 'react';
import { Link } from 'react-router';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import NoteAddOutlinedIcon from '@mui/icons-material/NoteAddOutlined';
import EditNoteOutlinedIcon from '@mui/icons-material/EditNoteOutlined';
import EventRepeatOutlinedIcon from '@mui/icons-material/EventRepeatOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { canOpenAppointmentResult } from '@/entities/appointment';
import type { Appointment } from '@/entities/appointment';

type AppointmentActionsProps = {
  appointment: Appointment;
  canResult: boolean;
  canReschedule: boolean;
  canDownload: boolean;
  onReschedule: () => void;
  onDownload: () => void;
};

export function AppointmentActions({
  appointment,
  canResult,
  canReschedule,
  canDownload,
  onReschedule,
  onDownload,
}: AppointmentActionsProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const showResult = canResult && canOpenAppointmentResult(appointment);
  const open = anchor !== null;
  const menuId = `appointment-actions-${appointment.id}`;
  const close = () => setAnchor(null);

  return (
    <>
      <IconButton
        size="small"
        aria-label="Appointment actions"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        disabled={!showResult && !canReschedule && !canDownload}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        <MoreVertIcon />
      </IconButton>
      <Menu
        id={menuId}
        anchorEl={anchor}
        open={open}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {showResult && (
          <MenuItem
            component={Link}
            to={`/appointments/${appointment.id}/result`}
            onClick={close}
          >
            <ListItemIcon>
              {appointment.hasResult ? (
                <EditNoteOutlinedIcon />
              ) : (
                <NoteAddOutlinedIcon />
              )}
            </ListItemIcon>
            {appointment.hasResult ? 'Update result' : 'Create result'}
          </MenuItem>
        )}
        {canReschedule && (
          <MenuItem
            onClick={() => {
              close();
              onReschedule();
            }}
          >
            <ListItemIcon>
              <EventRepeatOutlinedIcon />
            </ListItemIcon>
            Reschedule
          </MenuItem>
        )}
        {canDownload && (
          <MenuItem
            disabled={!appointment.hasResult}
            onClick={() => {
              close();
              onDownload();
            }}
          >
            <ListItemIcon>
              <PictureAsPdfOutlinedIcon />
            </ListItemIcon>
            Download PDF
          </MenuItem>
        )}
      </Menu>
    </>
  );
}
