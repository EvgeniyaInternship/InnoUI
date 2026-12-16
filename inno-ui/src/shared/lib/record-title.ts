type TitledRecord = {
  id: string;
  title: string;
};

export function recordTitle(
  records: readonly TitledRecord[],
  id: string,
): string {
  if (id.length === 0) {
    return '';
  }
  return records.find((record) => record.id === id)?.title ?? 'Unknown';
}
