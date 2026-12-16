import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  DoctorRemovedAccountRemainsError,
  deleteDoctor,
  deleteDoctorAccount,
} from '@/entities/doctor';
import type { Doctor } from '@/entities/doctor';
import { doctorsPath } from '@/shared/config/routes';

function readLoadError(loadError: unknown, fallback: string): string {
  return loadError instanceof Error ? loadError.message : fallback;
}

export function useDoctorRemoval(doctor: Doctor | null) {
  const navigate = useNavigate();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [accountLeftId, setAccountLeftId] = useState<string | null>(null);
  const confirmDelete = (): void => {
    if (doctor === null) {
      return;
    }
    setIsDeleting(true);
    setDeleteError(null);
    const removal =
      accountLeftId === null
        ? deleteDoctor(doctor)
        : deleteDoctorAccount(accountLeftId);
    void removal
      .then(() => {
        void navigate(doctorsPath);
      })
      .catch((removeError: unknown) => {
        if (removeError instanceof DoctorRemovedAccountRemainsError) {
          setAccountLeftId(removeError.accountId);
        }
        setDeleteError(
          readLoadError(removeError, 'Could not delete this doctor.'),
        );
      })
      .finally(() => {
        setIsDeleting(false);
      });
  };
  return {
    isDeleteOpen,
    setIsDeleteOpen,
    isDeleting,
    deleteError,
    setDeleteError,
    accountLeftId,
    confirmDelete,
  };
}
