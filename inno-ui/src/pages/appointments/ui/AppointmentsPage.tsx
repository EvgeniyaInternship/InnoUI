import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import {
  accountRole,
  loadAccountContact,
  loadPatientAccounts,
} from '@/entities/account';
import {
  appointmentStatus,
  canOpenAppointmentResult,
  createAppointment,
  loadAppointment,
  loadAppointments,
  loadResult,
  loadSchedule,
  loadSlots,
  saveSchedule,
  statuses,
  updateAppointment,
} from '@/entities/appointment';
import type {
  Appointment,
  AppointmentResult,
  Slot,
  WorkingHours,
} from '@/entities/appointment';
import { doctorName, loadDoctor, loadDoctorRecords } from '@/entities/doctor';
import { loadService, formatServicePrice } from '@/entities/service';
import { loadSpecializations } from '@/entities/specialization';
import { formatPersonName } from '@/shared/lib/person-name';
import { useClinicSession } from '@/shared/session/clinic-session';
import { Pager } from '@/shared/ui/pager/Pager';
import {
  FilterActions,
  FilterFields,
  FilterPanel,
} from '@/shared/ui/catalog-filter/catalog-filter.styles';
import {
  BackButton,
  PageSection,
} from '@/shared/ui/page-section/page-section.styles';
import {
  AppointmentPanel,
  AppointmentStatusField,
  AppointmentTable,
  SlotButton,
  SlotConfirmation,
} from './Appointments.styles';
import { AppointmentActions } from './AppointmentActions';
import { useRequest } from './use-request';

const listPath = '/appointments';
const appointmentPageSize = 9;
const schedulePageSize = 9;

const utcToday = () => new Date().toISOString().slice(0, 10);
const time = (value: string) =>
  new Date(value).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  });
const dateTime = (value: string) =>
  `${new Date(value).toLocaleDateString('en-GB', { timeZone: 'UTC' })} ${time(value)} UTC`;
const message = (error: unknown) =>
  error instanceof Error ? error.message : 'Request failed.';
const days = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];
const staffRole = (role?: number | null) =>
  role === accountRole.admin || role === accountRole.receptionist;

function Back({ to = listPath }: { to?: string }) {
  return (
    <BackButton component={Link} to={to} startIcon={<ArrowBackOutlinedIcon />}>
      Back
    </BackButton>
  );
}
function Heading({ title, back = '/' }: { title: string; back?: string }) {
  return (
    <>
      <Back to={back} />
      <Typography variant="h4" component="h1">
        {title}
      </Typography>
    </>
  );
}
function Loading({ error }: { error?: string }) {
  return error ? (
    <Alert severity="error">{error}</Alert>
  ) : (
    <Typography color="text.secondary">Loading…</Typography>
  );
}
function SlotPicker({
  doctorId,
  serviceId,
  onSelect,
}: {
  doctorId: string;
  serviceId: string;
  onSelect: (slot: Slot) => void;
}) {
  const [date, setDate] = useState(utcToday);
  const slots = useRequest(async () => {
    if (!date) return [];
    const available = await loadSlots(doctorId, serviceId, date);
    return available.filter((slot) => Date.parse(slot.startsAt) > Date.now());
  }, `${doctorId}/${serviceId}/${date}`);
  return (
    <Stack spacing={2}>
      <Typography variant="h6">Available slots</Typography>
      <TextField
        type="date"
        label="Appointment date (UTC)"
        value={date}
        onChange={(event) => setDate(event.target.value)}
        slotProps={{
          inputLabel: { shrink: true },
          htmlInput: { min: utcToday() },
        }}
        sx={{ maxWidth: 250 }}
      />
      <AppointmentPanel>
        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
          {slots.data ? (
            slots.data.length ? (
              slots.data.map((slot) => (
                <SlotButton
                  key={slot.startsAt}
                  variant="outlined"
                  onClick={() => onSelect(slot)}
                >
                  {time(slot.startsAt)}
                </SlotButton>
              ))
            ) : (
              <Typography color="text.secondary">
                No available slots for this date.
              </Typography>
            )
          ) : (
            <Loading error={slots.error} />
          )}
        </Stack>
      </AppointmentPanel>
    </Stack>
  );
}
export function BookingPage() {
  const { serviceId = '' } = useParams();
  const { account, isSessionReady } = useClinicSession();
  const navigate = useNavigate();
  const record = useRequest(async () => {
    const service = await loadService(serviceId);
    const [doctor, specialties] = await Promise.all([
      loadDoctor(service.doctorId),
      loadSpecializations(),
    ]);
    return {
      service,
      doctor,
      specialty: specialties.find((item) => item.id === doctor.specializationId)
        ?.title,
    };
  }, serviceId);
  const [selected, setSelected] = useState<Slot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!isSessionReady)
    return (
      <PageSection>
        <Loading />
      </PageSection>
    );
  if (!account || account.role !== accountRole.patient)
    return <Navigate to="/" replace />;
  if (!record.data)
    return (
      <PageSection>
        <Back to="/services" />
        <Loading error={record.error} />
      </PageSection>
    );
  const { service, doctor, specialty } = record.data;
  async function book() {
    if (!selected || !account?.id) return;
    setBusy(true);
    setError('');
    try {
      await createAppointment({
        doctorId: doctor.id,
        serviceId: service.id,
        patientId: account.id,
        startsAt: selected.startsAt,
      });
      navigate(listPath);
    } catch (error) {
      setError(message(error));
      setBusy(false);
    }
  }
  return (
    <PageSection>
      {selected ? (
        <Button
          sx={{ alignSelf: 'start' }}
          startIcon={<ArrowBackOutlinedIcon />}
          onClick={() => {
            setSelected(null);
            setError('');
          }}
          disabled={busy}
        >
          Back
        </Button>
      ) : (
        <Back to={`/doctors/${doctor.id}`} />
      )}
      <AppointmentPanel>
        <Stack
          direction="row"
          spacing={2}
          sx={{ justifyContent: 'space-between' }}
        >
          <Stack spacing={1}>
            <Typography variant="h4" component="h1">
              {service.title}
            </Typography>
            <Typography color="text.secondary">
              {service.description}
            </Typography>
            <Typography>Duration: {service.durationMinutes} min</Typography>
          </Stack>
          <Chip label={formatServicePrice(service.price)} variant="outlined" />
        </Stack>
        {selected && (
          <SlotConfirmation>
            <Stack spacing={1} sx={{ mt: 3 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Typography>Doctor:</Typography>
                <Avatar sx={{ width: 28, height: 28 }}>
                  <PersonOutlinedIcon fontSize="small" />
                </Avatar>
                <Typography>{doctorName(doctor)}</Typography>
              </Stack>
              <Typography>
                Chosen time: {dateTime(selected.startsAt)}
              </Typography>
            </Stack>
          </SlotConfirmation>
        )}
      </AppointmentPanel>
      {!selected && (
        <AppointmentPanel>
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <Avatar>
              <PersonOutlinedIcon />
            </Avatar>
            <Box>
              <Typography variant="h6">{doctorName(doctor)}</Typography>
              <Typography color="text.secondary">{specialty}</Typography>
            </Box>
          </Stack>
        </AppointmentPanel>
      )}
      {error && <Alert severity="error">{error}</Alert>}
      {!service.isActive ? (
        <Alert severity="warning">This service is unavailable.</Alert>
      ) : selected ? (
        <Button
          variant="contained"
          color="secondary"
          sx={{ alignSelf: 'end' }}
          disabled={busy || !account.id}
          onClick={book}
        >
          Create appointment
        </Button>
      ) : (
        <SlotPicker
          doctorId={doctor.id}
          serviceId={service.id}
          onSelect={setSelected}
        />
      )}
    </PageSection>
  );
}
async function appointmentDetails(
  item: Appointment,
  patientNames?: Map<string, string>,
) {
  const [service, doctor, patient] = await Promise.all([
    loadService(item.serviceId).catch(() => null),
    loadDoctor(item.doctorId).catch(() => null),
    patientNames?.has(item.patientId)
      ? Promise.resolve(null)
      : loadAccountContact(item.patientId).catch(() => null),
  ]);
  return {
    ...item,
    service: service?.title ?? item.serviceId,
    price: service?.price,
    doctor: doctor ? doctorName(doctor) : item.doctorId,
    patient:
      patientNames?.get(item.patientId) ??
      (patient ? formatPersonName(patient) : item.patientId),
  };
}
export function AppointmentsPage() {
  const { account, isSessionReady } = useClinicSession();
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(0);
  const [draftSearch, setDraftSearch] = useState('');
  const [draftFilter, setDraftFilter] = useState(0);
  const [pageNumber, setPageNumber] = useState(0);
  const [dateOrder, setDateOrder] = useState<'asc' | 'desc'>('desc');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reschedule, setReschedule] = useState<Appointment | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const records = useRequest(async () => {
    if (!account) return [];
    const names =
      account.role === accountRole.patient
        ? []
        : await loadPatientAccounts().catch(() => []);
    const patientNames = new Map(
      names.map((name) => [name.id, formatPersonName(name)]),
    );
    return Promise.all(
      (await loadAppointments()).map((item) =>
        appointmentDetails(item, patientNames),
      ),
    );
  }, `${account?.id}/${revision}`);
  if (!isSessionReady)
    return (
      <PageSection>
        <Loading />
      </PageSection>
    );
  if (!account) return <Navigate to="/" replace />;
  const patient = account.role === accountRole.patient;
  const doctor = account.role === accountRole.doctor;
  const canEdit = !patient;
  const canResult = doctor || account.role === accountRole.admin;
  const rows = records.data
    ?.filter(
      (item) =>
        (!filter || item.status === filter) &&
        [item.service, item.doctor, item.patient, dateTime(item.startsAt)]
          .join(' ')
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
    .sort((left, right) => {
      const difference = Date.parse(left.startsAt) - Date.parse(right.startsAt);
      return dateOrder === 'asc' ? difference : -difference;
    });
  const totalPages = Math.ceil((rows?.length ?? 0) / appointmentPageSize);
  const currentPage = Math.min(pageNumber, Math.max(totalPages - 1, 0));
  const pageRows = rows?.slice(
    currentPage * appointmentPageSize,
    (currentPage + 1) * appointmentPageSize,
  );
  async function update(item: {
    id: string;
    status?: number;
    startsAt?: string;
  }) {
    setBusy(true);
    setError('');
    try {
      await updateAppointment(item);
      setRevision((value) => value + 1);
      setReschedule(null);
      setSlot(null);
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <PageSection>
      <Heading title={patient || doctor ? 'My appointments' : 'Appointments'} />
      <FilterPanel
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(draftSearch.trim());
          setFilter(draftFilter);
          setPageNumber(0);
        }}
      >
        <FilterFields>
          <TextField
            label="Search appointments"
            size="small"
            fullWidth
            value={draftSearch}
            onChange={(event) => setDraftSearch(event.target.value)}
          />
          <TextField
            select
            label="Status"
            size="small"
            fullWidth
            value={draftFilter}
            onChange={(event) => setDraftFilter(Number(event.target.value))}
          >
            <MenuItem value={0}>All statuses</MenuItem>
            {statuses.map((status, index) => (
              <MenuItem key={status} value={index + 1}>
                {status}
              </MenuItem>
            ))}
          </TextField>
          <FilterActions>
            <Button type="submit" variant="contained">
              Search
            </Button>
            <Button
              type="button"
              onClick={() => {
                setDraftSearch('');
                setDraftFilter(0);
                setSearch('');
                setFilter(0);
                setPageNumber(0);
              }}
            >
              Clear
            </Button>
          </FilterActions>
        </FilterFields>
      </FilterPanel>
      {error && <Alert severity="error">{error}</Alert>}
      {notice && (
        <Alert severity="info" onClose={() => setNotice('')}>
          {notice}
        </Alert>
      )}
      {!pageRows ? (
        <Loading error={records.error} />
      ) : (
        <AppointmentTable>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sortDirection={dateOrder}>
                  <TableSortLabel
                    active
                    direction={dateOrder}
                    onClick={() => {
                      setDateOrder((current) =>
                        current === 'asc' ? 'desc' : 'asc',
                      );
                      setPageNumber(0);
                    }}
                  >
                    Date and time
                  </TableSortLabel>
                </TableCell>
                <TableCell>Service</TableCell>
                {!doctor && <TableCell>Doctor</TableCell>}
                {!patient && <TableCell>Patient</TableCell>}
                {!doctor && <TableCell>Price</TableCell>}
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pageRows.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{dateTime(item.startsAt)}</TableCell>
                  <TableCell>{item.service}</TableCell>
                  {!doctor && <TableCell>{item.doctor}</TableCell>}
                  {!patient && <TableCell>{item.patient}</TableCell>}
                  {!doctor && (
                    <TableCell>
                      {item.price === undefined
                        ? '—'
                        : formatServicePrice(item.price)}
                    </TableCell>
                  )}
                  <TableCell>
                    <AppointmentStatusField
                      select
                      size="small"
                      value={item.status}
                      appointmentStatusValue={item.status}
                      disabled={busy || !canEdit}
                      slotProps={{
                        select: {
                          inputProps: { 'aria-label': 'Appointment status' },
                        },
                      }}
                      onChange={(event) =>
                        update({
                          id: item.id,
                          status: Number(event.target.value),
                        })
                      }
                    >
                      {statuses.map((status, index) => (
                        <MenuItem key={status} value={index + 1}>
                          {status}
                        </MenuItem>
                      ))}
                    </AppointmentStatusField>
                  </TableCell>
                  <TableCell align="right">
                    <AppointmentActions
                      appointment={item}
                      canResult={canResult}
                      canReschedule={
                        staffRole(account.role) &&
                        item.status === appointmentStatus.scheduled
                      }
                      canDownload={!doctor}
                      onReschedule={() => {
                        setReschedule(item);
                        setSlot(null);
                        setError('');
                      }}
                      onDownload={() =>
                        setNotice('PDF download is coming soon.')
                      }
                    />
                  </TableCell>
                </TableRow>
              ))}
              {pageRows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7}>No appointments found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </AppointmentTable>
      )}
      <Pager
        pageNumber={currentPage}
        totalPages={totalPages}
        onPageChange={setPageNumber}
      />
      <Dialog
        open={reschedule !== null}
        onClose={() => !busy && setReschedule(null)}
        fullWidth
      >
        <DialogTitle>Reschedule appointment</DialogTitle>
        <DialogContent>
          {reschedule &&
            (slot ? (
              <SlotConfirmation>
                <Typography>New time: {dateTime(slot.startsAt)}</Typography>
              </SlotConfirmation>
            ) : (
              <SlotPicker
                doctorId={reschedule.doctorId}
                serviceId={reschedule.serviceId}
                onSelect={setSlot}
              />
            ))}
          {error && <Alert severity="error">{error}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button
            disabled={busy}
            onClick={() => (slot ? setSlot(null) : setReschedule(null))}
          >
            Back
          </Button>
          <Button
            disabled={busy || !slot}
            onClick={() =>
              reschedule &&
              slot &&
              update({ id: reschedule.id, startsAt: slot.startsAt })
            }
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </PageSection>
  );
}
export function ResultPage() {
  const { appointmentId = '' } = useParams();
  const { account, isSessionReady } = useClinicSession();
  const record = useRequest(async () => {
    const names = await loadPatientAccounts().catch(() => []);
    const appointment = await appointmentDetails(
      await loadAppointment(appointmentId),
      new Map(names.map((name) => [name.id, formatPersonName(name)])),
    );
    return {
      appointment,
      result: appointment.hasResult
        ? await loadResult(appointmentId)
        : undefined,
    };
  }, appointmentId);
  if (!isSessionReady)
    return (
      <PageSection>
        <Loading />
      </PageSection>
    );
  if (
    !account ||
    ![accountRole.admin, accountRole.doctor].some(
      (role) => role === account.role,
    )
  )
    return <Navigate to={listPath} replace />;
  return (
    <PageSection>
      <Heading
        title={
          record.data
            ? record.data.appointment.hasResult
              ? 'Update appointment result'
              : 'Create appointment result'
            : 'Appointment result'
        }
        back={listPath}
      />
      {record.data ? (
        canOpenAppointmentResult(record.data.appointment) ? (
          <ResultForm key={appointmentId} {...record.data} />
        ) : (
          <Alert severity="info">
            Complete the appointment before creating a result.
          </Alert>
        )
      ) : (
        <Loading error={record.error} />
      )}
    </PageSection>
  );
}
function ResultForm({
  appointment,
  result,
}: {
  appointment: Awaited<ReturnType<typeof appointmentDetails>>;
  result?: AppointmentResult;
}) {
  const navigate = useNavigate();
  const [fields, setFields] = useState(
    result ?? { title: '', description: '', recommendations: '' },
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(false);
  async function submit() {
    setBusy(true);
    setError('');
    try {
      const saved = await updateAppointment({
        id: appointment.id,
        status: appointment.status,
        title: fields.title.trim(),
        description: fields.description.trim(),
        recommendations: fields.recommendations.trim(),
      });
      if (!saved.appointment.hasResult || !saved.result) {
        throw new Error('The appointment result was not saved.');
      }
      navigate(listPath);
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      spacing={3}
      sx={{ alignItems: 'stretch' }}
    >
      <AppointmentPanel sx={{ flex: '1 1 25%' }}>
        <Stack spacing={2}>
          <Typography variant="h6">{appointment.service}</Typography>
          <Typography>Date: {dateTime(appointment.startsAt)}</Typography>
          <Typography>Patient: {appointment.patient}</Typography>
          <AppointmentStatusField
            select
            label="Status"
            value={appointment.status}
            appointmentStatusValue={appointment.status}
            disabled
          >
            {statuses.map((label, index) => (
              <MenuItem key={label} value={index + 1}>
                {label}
              </MenuItem>
            ))}
          </AppointmentStatusField>
        </Stack>
      </AppointmentPanel>
      <AppointmentPanel sx={{ flex: '3 1 70%' }}>
        <Stack
          component="form"
          spacing={2}
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          {(['title', 'description', 'recommendations'] as const).map(
            (field) => (
              <TextField
                key={field}
                label={
                  field === 'title'
                    ? 'Title (short summary)'
                    : field === 'description'
                      ? 'Description'
                      : 'Recommendations'
                }
                value={fields[field]}
                onChange={(event) =>
                  setFields((current) => ({
                    ...current,
                    [field]: event.target.value,
                  }))
                }
                multiline={field !== 'title'}
                minRows={
                  field === 'description'
                    ? 6
                    : field === 'recommendations'
                      ? 2
                      : undefined
                }
                required
                disabled={busy}
              />
            ),
          )}
          {error && <Alert severity="error">{error}</Alert>}
          {notice && (
            <Alert severity="info">PDF download is coming soon.</Alert>
          )}
          <Stack direction="row" spacing={1} sx={{ justifyContent: 'end' }}>
            <Button
              variant="outlined"
              disabled={!result}
              onClick={() => setNotice(true)}
            >
              Download PDF
            </Button>
            <Button type="submit" variant="contained" disabled={busy}>
              {result ? 'Save changes' : 'Create result'}
            </Button>
          </Stack>
        </Stack>
      </AppointmentPanel>
    </Stack>
  );
}
export function SchedulesPage() {
  const { account, isSessionReady } = useClinicSession();
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState('');
  const [draftSearch, setDraftSearch] = useState('');
  const [pageNumber, setPageNumber] = useState(0);
  const [editing, setEditing] = useState<{
    id: string;
    name: string;
    windows: WorkingHours[];
  } | null>(null);
  const data = useRequest(async () => {
    if (!staffRole(account?.role)) return [];
    const [doctors, schedule] = await Promise.all([
      loadDoctorRecords(),
      loadSchedule(),
    ]);
    return Promise.all(
      doctors.map(async (doctor) => ({
        id: doctor.id,
        name: doctorName(await loadDoctor(doctor.id)),
        windows: schedule.filter((window) => window.doctorId === doctor.id),
      })),
    );
  }, `${account?.id}/${revision}`);
  if (!isSessionReady)
    return (
      <PageSection>
        <Loading />
      </PageSection>
    );
  if (!staffRole(account?.role)) return <Navigate to="/" replace />;
  const filteredDoctors = data.data?.filter((doctor) =>
    doctor.name.toLowerCase().includes(search.toLowerCase()),
  );
  const totalPages = Math.ceil(
    (filteredDoctors?.length ?? 0) / schedulePageSize,
  );
  const currentPage = Math.min(pageNumber, Math.max(totalPages - 1, 0));
  const pageDoctors = filteredDoctors?.slice(
    currentPage * schedulePageSize,
    (currentPage + 1) * schedulePageSize,
  );
  return (
    <PageSection>
      <Heading title="Doctors’ schedules" />
      <FilterPanel
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(draftSearch.trim());
          setPageNumber(0);
        }}
      >
        <FilterFields>
          <TextField
            label="Search doctors"
            size="small"
            fullWidth
            value={draftSearch}
            onChange={(event) => setDraftSearch(event.target.value)}
          />
          <FilterActions>
            <Button type="submit" variant="contained">
              Search
            </Button>
            <Button
              type="button"
              onClick={() => {
                setDraftSearch('');
                setSearch('');
                setPageNumber(0);
              }}
            >
              Clear
            </Button>
          </FilterActions>
        </FilterFields>
      </FilterPanel>
      {pageDoctors ? (
        <AppointmentTable>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Doctor</TableCell>
                {days.map((day) => (
                  <TableCell key={day}>{day}</TableCell>
                ))}
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {pageDoctors.map((doctor) => (
                <TableRow key={doctor.id}>
                  <TableCell>{doctor.name}</TableCell>
                  {days.map((day, index) => (
                    <TableCell key={day}>
                      {doctor.windows
                        .filter(
                          (window) => window.dayOfWeek === (index + 1) % 7,
                        )
                        .map(
                          (window) =>
                            `${window.startTime.slice(0, 5)} – ${window.endTime.slice(0, 5)}`,
                        )
                        .join(', ') || 'Day off'}
                    </TableCell>
                  ))}
                  <TableCell>
                    <Button
                      variant="outlined"
                      color="success"
                      onClick={() => setEditing(doctor)}
                    >
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {pageDoctors.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9}>No doctors found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </AppointmentTable>
      ) : (
        <Loading error={data.error} />
      )}{' '}
      <Pager
        pageNumber={currentPage}
        totalPages={totalPages}
        onPageChange={setPageNumber}
      />
      {editing && (
        <ScheduleEditor
          doctor={editing}
          onClose={() => setEditing(null)}
          onSave={() => {
            setEditing(null);
            setRevision((value) => value + 1);
          }}
        />
      )}
    </PageSection>
  );
}
function ScheduleEditor({
  doctor,
  onClose,
  onSave,
}: {
  doctor: { id: string; name: string; windows: WorkingHours[] };
  onClose: () => void;
  onSave: () => void;
}) {
  const [windows, setWindows] = useState(doctor.windows);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    setError('');
    try {
      await saveSchedule(
        doctor.id,
        windows.map(({ dayOfWeek, startTime, endTime }) => ({
          dayOfWeek,
          startTime: startTime.length === 5 ? `${startTime}:00` : startTime,
          endTime: endTime.length === 5 ? `${endTime}:00` : endTime,
        })),
      );
      onSave();
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog open fullWidth onClose={() => !busy && onClose()}>
      <DialogTitle>Edit schedule · {doctor.name}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          {days.map((day, index) => {
            const weekday = (index + 1) % 7;
            return (
              <Stack key={day} spacing={1}>
                <Typography sx={{ fontWeight: 600 }}>{day}</Typography>
                {windows.map(
                  (window, i) =>
                    window.dayOfWeek === weekday && (
                      <Stack key={i} direction="row" spacing={1}>
                        <TextField
                          type="time"
                          label="From"
                          value={window.startTime.slice(0, 5)}
                          slotProps={{ inputLabel: { shrink: true } }}
                          onChange={(event) =>
                            setWindows((current) =>
                              current.map((item, j) =>
                                i === j
                                  ? { ...item, startTime: event.target.value }
                                  : item,
                              ),
                            )
                          }
                        />
                        <TextField
                          type="time"
                          label="To"
                          value={window.endTime.slice(0, 5)}
                          slotProps={{ inputLabel: { shrink: true } }}
                          onChange={(event) =>
                            setWindows((current) =>
                              current.map((item, j) =>
                                i === j
                                  ? { ...item, endTime: event.target.value }
                                  : item,
                              ),
                            )
                          }
                        />
                        <Button
                          onClick={() =>
                            setWindows((current) =>
                              current.filter((_, j) => i !== j),
                            )
                          }
                        >
                          Remove
                        </Button>
                      </Stack>
                    ),
                )}
                <Button
                  sx={{ alignSelf: 'start' }}
                  onClick={() =>
                    setWindows((current) => [
                      ...current,
                      {
                        doctorId: doctor.id,
                        dayOfWeek: weekday,
                        startTime: '09:00',
                        endTime: '16:00',
                      },
                    ])
                  }
                >
                  Add hours
                </Button>
              </Stack>
            );
          })}
          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button disabled={busy} onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={
            busy ||
            windows.some(
              (window) =>
                !window.startTime ||
                !window.endTime ||
                window.startTime >= window.endTime,
            )
          }
          onClick={save}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
