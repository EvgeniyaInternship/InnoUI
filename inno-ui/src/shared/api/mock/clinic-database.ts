const databaseStorageKey = 'clinic.mockDatabase';
const createdAt = '2024-01-15T00:00:00.000Z';

const adminAccountId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
const helenAccountId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1';
const omarAccountId = 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1';
const danAccountId = 'dddddddd-dddd-4ddd-8ddd-ddddddddddd1';
const minaAccountId = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1';
const receptionistAccountId = 'ffffffff-ffff-4fff-8fff-fffffffffff1';
const patientAccountId = '99999999-9999-4999-8999-999999999991';

export const mockAdminAccountId = adminAccountId;

export type MockAccount = {
  id: string;
  phoneNumber: string;
  email: string;
  role: number;
  photoId: string | null;
  firstName: string;
  lastName: string;
  middleName: string | null;
  createdAt: string;
};

export type MockDoctor = {
  id: string;
  accountId: string;
  birthDate: string;
  workStartDate: string;
  officeId: string;
  specializationId: string;
  createdAt: string;
};

export type MockService = {
  id: string;
  title: string;
  description: string;
  price: number;
  durationMinutes: number;
  isActive: boolean;
  doctorId: string;
};

export type MockPatient = {
  id: string;
  accountId: string;
  birthDate: string;
  insuranceNumber: string;
  createdAt: string;
};

export type MockStaff = {
  id: string;
  accountId: string;
  birthDate: string;
  workStartDate: string;
  officeId: string;
  specializationId: string | null;
  createdAt: string;
};

export type MockOffice = {
  id: string;
  title: string;
};

export type MockSpecialization = {
  id: string;
  title: string;
  description: string;
};

export type MockDatabase = {
  accounts: MockAccount[];
  doctors: MockDoctor[];
  patients: MockPatient[];
  staff: MockStaff[];
  services: MockService[];
  offices: MockOffice[];
  specializations: MockSpecialization[];
};

const cardiologyOfficeId = '11111111-1111-4111-8111-111111111101';
const pediatricsOfficeId = '11111111-1111-4111-8111-111111111102';
const generalOfficeId = '11111111-1111-4111-8111-111111111103';
const cardiologyId = '22222222-2222-4222-8222-222222222201';
const pediatricsId = '22222222-2222-4222-8222-222222222202';
const generalId = '22222222-2222-4222-8222-222222222203';

function createSeed(): MockDatabase {
  return {
    accounts: [
      account(adminAccountId, 'Ada', 'Admin', null, 'ada.admin@clinic.test', 1),
      account(
        receptionistAccountId,
        'Ria',
        'Reid',
        null,
        'ria.reid@clinic.test',
        2,
      ),
      account(
        helenAccountId,
        'Helen',
        'Ward',
        null,
        'helen.ward@clinic.test',
        3,
      ),
      account(
        omarAccountId,
        'Omar',
        'Hassan',
        null,
        'omar.hassan@clinic.test',
        3,
      ),
      account(danAccountId, 'Dan', 'Miller', null, 'dan.miller@clinic.test', 3),
      account(minaAccountId, 'Mina', 'Chen', null, 'mina.chen@clinic.test', 3),
      account(
        patientAccountId,
        'Pia',
        'Patel',
        null,
        'pia.patel@clinic.test',
        4,
      ),
    ],
    doctors: [
      doctor(
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',
        helenAccountId,
        '1979-11-02T00:00:00.000Z',
        '2015-04-01T00:00:00.000Z',
        cardiologyOfficeId,
        cardiologyId,
      ),
      doctor(
        'cccccccc-cccc-4ccc-8ccc-ccccccccccc2',
        omarAccountId,
        '1984-06-18T00:00:00.000Z',
        '2016-09-01T00:00:00.000Z',
        pediatricsOfficeId,
        pediatricsId,
      ),
      doctor(
        'dddddddd-dddd-4ddd-8ddd-ddddddddddd2',
        danAccountId,
        '1990-01-02T00:00:00.000Z',
        '2020-03-04T00:00:00.000Z',
        generalOfficeId,
        generalId,
      ),
      doctor(
        'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2',
        minaAccountId,
        '1988-03-22T00:00:00.000Z',
        '2018-02-12T00:00:00.000Z',
        cardiologyOfficeId,
        cardiologyId,
      ),
    ],
    patients: [
      {
        id: '99999999-9999-4999-8999-999999999992',
        accountId: patientAccountId,
        birthDate: '1996-08-20T00:00:00.000Z',
        insuranceNumber: 'AB123456C',
        createdAt,
      },
    ],
    staff: [
      staff(
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
        adminAccountId,
        '1982-04-09T00:00:00.000Z',
        '2012-01-16T00:00:00.000Z',
        generalOfficeId,
      ),
      staff(
        'ffffffff-ffff-4fff-8fff-fffffffffff2',
        receptionistAccountId,
        '1992-05-14T00:00:00.000Z',
        '2019-06-01T00:00:00.000Z',
        generalOfficeId,
      ),
    ],
    services: [
      service(
        '33333333-3333-4333-8333-333333333301',
        'Cardiology consultation',
        'First visit with a cardiologist',
        120,
        true,
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',
      ),
      service(
        '33333333-3333-4333-8333-333333333302',
        'Cardiology consultation',
        'First visit with a cardiologist',
        110,
        true,
        'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2',
      ),
      service(
        '33333333-3333-4333-8333-333333333303',
        'Pediatric checkup',
        'Routine checkup for a child',
        80,
        true,
        'cccccccc-cccc-4ccc-8ccc-ccccccccccc2',
      ),
      service(
        '33333333-3333-4333-8333-333333333304',
        'ECG',
        'Electrocardiogram recording',
        45,
        true,
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',
      ),
      service(
        '33333333-3333-4333-8333-333333333305',
        'Annual checkup',
        'A routine visit',
        40,
        true,
        'dddddddd-dddd-4ddd-8ddd-ddddddddddd2',
      ),
      service(
        '33333333-3333-4333-8333-333333333306',
        'Blood test',
        'Standard laboratory panel',
        25,
        true,
        'dddddddd-dddd-4ddd-8ddd-ddddddddddd2',
      ),
      service(
        '33333333-3333-4333-8333-333333333307',
        'Flu vaccination',
        'Seasonal influenza vaccine',
        30,
        false,
        'cccccccc-cccc-4ccc-8ccc-ccccccccccc2',
      ),
      service(
        '33333333-3333-4333-8333-333333333308',
        'Follow-up visit',
        'Review of test results',
        90,
        true,
        'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2',
      ),
      service(
        '33333333-3333-4333-8333-333333333309',
        'Skin check',
        'Visual skin examination',
        60,
        true,
        'dddddddd-dddd-4ddd-8ddd-ddddddddddd2',
      ),
      service(
        '33333333-3333-4333-8333-333333333310',
        'Nutrition consult',
        'Diet and lifestyle advice',
        70,
        true,
        'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2',
      ),
    ],
    offices: [
      { id: cardiologyOfficeId, title: 'Cardiology' },
      { id: pediatricsOfficeId, title: 'Pediatrics' },
      { id: generalOfficeId, title: 'General practice' },
    ],
    specializations: [
      {
        id: cardiologyId,
        title: 'Cardiology',
        description: 'Heart and circulation',
      },
      {
        id: pediatricsId,
        title: 'Pediatrics',
        description: 'Care for children',
      },
      {
        id: generalId,
        title: 'General practice',
        description: 'Everyday medical care',
      },
    ],
  };
}

let memory: MockDatabase | null = null;

export function readDatabase(): MockDatabase {
  if (memory !== null) {
    return memory;
  }
  const stored = readStoredDatabase();
  if (stored === null) {
    memory = createSeed();
    return memory;
  }
  memory = stored.staffWasStored
    ? stored.database
    : addSamplePeople(stored.database);
  if (!stored.staffWasStored) {
    saveDatabase();
  }
  return memory;
}

export function listSignInAccounts(): readonly MockAccount[] {
  return [...readDatabase().accounts].sort(compareSignInAccounts);
}

export function saveDatabase(): void {
  if (memory === null) {
    return;
  }
  try {
    sessionStorage.setItem(databaseStorageKey, JSON.stringify(memory));
  } catch {
    return;
  }
}

function readStoredDatabase(): {
  database: MockDatabase;
  staffWasStored: boolean;
} | null {
  try {
    const stored = sessionStorage.getItem(databaseStorageKey);
    if (stored === null) {
      return null;
    }
    const parsed: unknown = JSON.parse(stored);
    if (!isDatabase(parsed)) {
      return null;
    }
    const staffWasStored = Array.isArray(parsed.staff);
    return {
      staffWasStored,
      database: {
        ...parsed,
        patients: Array.isArray(parsed.patients) ? parsed.patients : [],
        staff: staffWasStored ? parsed.staff : [],
      },
    };
  } catch {
    return null;
  }
}

function addSamplePeople(database: MockDatabase): MockDatabase {
  const seed = createSeed();
  const accountIds = new Set(database.accounts.map((item) => item.id));
  const patientIds = new Set(database.patients.map((item) => item.id));
  return {
    ...database,
    accounts: [
      ...database.accounts,
      ...seed.accounts.filter(
        (item) =>
          !accountIds.has(item.id) &&
          (item.id === receptionistAccountId || item.id === patientAccountId),
      ),
    ],
    patients: [
      ...database.patients,
      ...seed.patients.filter((item) => !patientIds.has(item.id)),
    ],
    staff: seed.staff,
  };
}

function compareSignInAccounts(left: MockAccount, right: MockAccount): number {
  const roleOrder = [1, 2, 3, 4];
  const roleGap = roleOrder.indexOf(left.role) - roleOrder.indexOf(right.role);
  if (roleGap !== 0) {
    return roleGap;
  }
  const lastNameGap = left.lastName.localeCompare(right.lastName);
  if (lastNameGap !== 0) {
    return lastNameGap;
  }
  return left.firstName.localeCompare(right.firstName);
}

function isDatabase(
  value: unknown,
): value is MockDatabase & { patients?: MockPatient[]; staff?: MockStaff[] } {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as MockDatabase;
  return (
    Array.isArray(record.accounts) &&
    Array.isArray(record.doctors) &&
    Array.isArray(record.services) &&
    Array.isArray(record.offices) &&
    Array.isArray(record.specializations)
  );
}

function account(
  id: string,
  firstName: string,
  lastName: string,
  middleName: string | null,
  email: string,
  role: number,
): MockAccount {
  return {
    id,
    phoneNumber: '+447911123456',
    email,
    role,
    photoId: null,
    firstName,
    lastName,
    middleName,
    createdAt,
  };
}

function staff(
  id: string,
  accountId: string,
  birthDate: string,
  workStartDate: string,
  officeId: string,
): MockStaff {
  return {
    id,
    accountId,
    birthDate,
    workStartDate,
    officeId,
    specializationId: null,
    createdAt,
  };
}

function doctor(
  id: string,
  accountId: string,
  birthDate: string,
  workStartDate: string,
  officeId: string,
  specializationId: string,
): MockDoctor {
  return {
    id,
    accountId,
    birthDate,
    workStartDate,
    officeId,
    specializationId,
    createdAt,
  };
}

function service(
  id: string,
  title: string,
  description: string,
  price: number,
  isActive: boolean,
  doctorId: string,
): MockService {
  return {
    id,
    title,
    description,
    price,
    durationMinutes: 30,
    isActive,
    doctorId,
  };
}
