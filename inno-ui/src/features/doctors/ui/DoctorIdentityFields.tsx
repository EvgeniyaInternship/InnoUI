import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import type { Doctor } from '@/entities/doctor';
import { FieldGroup } from '@/shared/ui/editor-fields/FieldGroup';
import { WideControl } from '@/shared/ui/editor-fields/editor-fields.styles';
import { IconField } from '@/shared/ui/form-grid/IconField';

type DoctorIdentityFieldsProps = {
  doctor: Doctor;
  isAdmin: boolean;
  onPatch: (patch: Partial<Doctor>) => void;
};

export function DoctorIdentityFields({
  doctor,
  isAdmin,
  onPatch,
}: DoctorIdentityFieldsProps) {
  return (
    <>
      {isAdmin ? (
        <FieldGroup title="Name">
          <IconField
            icon={PersonOutlinedIcon}
            label="First name"
            size="small"
            value={doctor.firstName}
            onChange={(event) => onPatch({ firstName: event.target.value })}
            fullWidth
          />
          <IconField
            icon={AccountCircleOutlinedIcon}
            label="Middle name"
            size="small"
            value={doctor.middleName ?? ''}
            onChange={(event) => onPatch({ middleName: event.target.value })}
            fullWidth
          />
          <WideControl>
            <IconField
              icon={BadgeOutlinedIcon}
              label="Last name"
              size="small"
              value={doctor.lastName}
              onChange={(event) => onPatch({ lastName: event.target.value })}
              fullWidth
            />
          </WideControl>
        </FieldGroup>
      ) : null}
      <FieldGroup title="Contact">
        <IconField
          icon={EmailOutlinedIcon}
          label="Email"
          size="small"
          value={doctor.email ?? ''}
          onChange={(event) => onPatch({ email: event.target.value })}
          fullWidth
          disabled={!isAdmin}
        />
        <IconField
          icon={PhoneOutlinedIcon}
          label="Phone number"
          size="small"
          value={doctor.phoneNumber ?? ''}
          onChange={(event) => onPatch({ phoneNumber: event.target.value })}
          fullWidth
          disabled={!isAdmin}
        />
        {isAdmin ? (
          <WideControl>
            <IconField
              icon={PhotoCameraOutlinedIcon}
              label="Photo"
              size="small"
              value={doctor.photoId ?? ''}
              onChange={(event) =>
                onPatch({
                  photoId:
                    event.target.value.trim().length === 0
                      ? null
                      : event.target.value,
                })
              }
              fullWidth
            />
          </WideControl>
        ) : null}
      </FieldGroup>
    </>
  );
}
