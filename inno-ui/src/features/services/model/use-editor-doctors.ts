import { useEffect, useState } from 'react';
import { loadNamedDoctors } from '../api/services';
import type { NamedDoctor } from '../api/services';

function readLoadError(loadError: unknown, fallback: string): string {
  return loadError instanceof Error ? loadError.message : fallback;
}

export function useEditorDoctors(serviceId: string, isAdmin: boolean) {
  const [editorDoctors, setEditorDoctors] = useState<NamedDoctor[]>([]);
  const [editorDoctorError, setEditorDoctorError] = useState<string | null>(
    null,
  );
  const [doctorLookupAttempt, setDoctorLookupAttempt] = useState(0);
  const [trackedServiceId, setTrackedServiceId] = useState(serviceId);
  if (serviceId !== trackedServiceId) {
    setTrackedServiceId(serviceId);
    setEditorDoctors([]);
    setEditorDoctorError(null);
  }
  useEffect(() => {
    if (!isAdmin) {
      return;
    }
    let isCurrent = true;
    void loadNamedDoctors()
      .then((named) => {
        if (!isCurrent) {
          return;
        }
        setEditorDoctors(named.doctors);
        setEditorDoctorError(named.nameError);
      })
      .catch((loadError: unknown) => {
        if (!isCurrent) {
          return;
        }
        setEditorDoctors([]);
        setEditorDoctorError(
          readLoadError(loadError, 'Could not load doctors.'),
        );
      });
    return () => {
      isCurrent = false;
    };
  }, [isAdmin, doctorLookupAttempt]);
  return { editorDoctors, editorDoctorError, setDoctorLookupAttempt };
}
