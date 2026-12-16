import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import MedicalServicesOutlinedIcon from '@mui/icons-material/MedicalServicesOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import MenuItem from '@mui/material/MenuItem';
import type { Doctor } from '@/entities/doctor';
import type { Office } from '@/entities/office';
import type { Specialization } from '@/entities/specialization';
import { todayDateInputValue } from '@/shared/lib/iso-date';
import { DateField } from '@/shared/ui/date-field/DateField';
import { FieldGroup } from '@/shared/ui/editor-fields/FieldGroup';
import { FieldIcon } from '@/shared/ui/form-grid/FieldIcon';
import { IconField } from '@/shared/ui/form-grid/IconField';

type DoctorPracticeFieldsProps = {
  doctor: Doctor;
  offices: readonly Office[];
  specializations: readonly Specialization[];
  onPatch: (patch: Partial<Doctor>) => void;
};

export function DoctorPracticeFields({
  doctor,
  offices,
  specializations,
  onPatch,
}: DoctorPracticeFieldsProps) {
  const hasSpecialization = specializations.some(
    (specialization) => specialization.id === doctor.specializationId,
  );
  const hasOffice = offices.some((office) => office.id === doctor.officeId);
  return (
    <>
      <FieldGroup title="Practice">
        <IconField
          select
          icon={MedicalServicesOutlinedIcon}
          label="Specialization"
          size="small"
          value={doctor.specializationId}
          onChange={(event) =>
            onPatch({ specializationId: event.target.value })
          }
          fullWidth
        >
          {specializations.map((specialization) => (
            <MenuItem key={specialization.id} value={specialization.id}>
              {specialization.title}
            </MenuItem>
          ))}
          {hasSpecialization ? null : (
            <MenuItem value={doctor.specializationId}>Unknown</MenuItem>
          )}
        </IconField>
        <IconField
          select
          icon={ApartmentOutlinedIcon}
          label="Office"
          size="small"
          value={doctor.officeId}
          onChange={(event) => onPatch({ officeId: event.target.value })}
          fullWidth
        >
          {offices.map((office) => (
            <MenuItem key={office.id} value={office.id}>
              {office.title}
            </MenuItem>
          ))}
          {hasOffice ? null : (
            <MenuItem value={doctor.officeId}>Unknown</MenuItem>
          )}
        </IconField>
      </FieldGroup>
      <FieldGroup title="Dates">
        <DateField
          label="Birth date"
          size="small"
          value={doctor.birthDate}
          onChange={(event) => onPatch({ birthDate: event.target.value })}
          fullWidth
          slotProps={{
            htmlInput: { max: todayDateInputValue() },
            input: {
              startAdornment: <FieldIcon icon={CalendarMonthOutlinedIcon} />,
            },
          }}
        />
        <DateField
          label="Work start date"
          size="small"
          value={doctor.workStartDate}
          onChange={(event) => onPatch({ workStartDate: event.target.value })}
          fullWidth
          slotProps={{
            htmlInput: { max: todayDateInputValue() },
            input: {
              startAdornment: <FieldIcon icon={WorkOutlineOutlinedIcon} />,
            },
          }}
        />
      </FieldGroup>
    </>
  );
}
