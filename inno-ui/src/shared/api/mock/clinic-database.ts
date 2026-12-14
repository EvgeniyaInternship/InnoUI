const databaseStorageKey = 'clinic.mockDatabase';
const createdAt = '2024-01-15T00:00:00.000Z';

const adminAccountId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
const helenAccountId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1';
const omarAccountId = 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1';
const danAccountId = 'dddddddd-dddd-4ddd-8ddd-ddddddddddd1';
const minaAccountId = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1';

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
    patients: [],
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
  memory = readStoredDatabase() ?? createSeed();
  return memory;
}

export function saveDatabase(): void {
  if (memory === null) {
    return;
  }
  try {
    sessionStorage.setItem(databaseStorageKey, JSON.stringify(memory));
  } catch {
    // The in-memory copy still serves this page.
  }
}

function readStoredDatabase(): MockDatabase | null {
  try {
    const stored = sessionStorage.getItem(databaseStorageKey);
    if (stored === null) {
      return null;
    }
    const parsed: unknown = JSON.parse(stored);
    if (!isDatabase(parsed)) {
      return null;
    }
    return {
      ...parsed,
      patients: Array.isArray(parsed.patients) ? parsed.patients : [],
    };
  } catch {
    return null;
  }
}

function isDatabase(
  value: unknown,
): value is MockDatabase & { patients?: MockPatient[] } {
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
