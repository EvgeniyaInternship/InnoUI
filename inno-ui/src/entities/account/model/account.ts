export const accountRole = {
  admin: 1,
  receptionist: 2,
  doctor: 3,
  patient: 4,
} as const;

export type AccountRole = (typeof accountRole)[keyof typeof accountRole];

export type Account = {
  id: string;
  email: string;
  phoneNumber: string;
  role: number;
  photoId: string | null;
  firstName: string;
  lastName: string;
  middleName: string;
  createdAt: string;
};

export type AccountName = {
  firstName: string;
  lastName: string;
  middleName: string | null;
};

export type AccountContact = AccountName & {
  email: string | null;
  phoneNumber: string | null;
  photoId: string | null;
  role: number | null;
};

export function accountRoleLabel(role: number): string {
  switch (role) {
    case accountRole.admin:
      return 'Admin';
    case accountRole.receptionist:
      return 'Receptionist';
    case accountRole.doctor:
      return 'Doctor';
    case accountRole.patient:
      return 'Patient';
    default:
      return 'Account';
  }
}
