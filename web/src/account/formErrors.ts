import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError, describeError } from '../api/client';

/** Puts a server refusal next to the field it is about, or above the form. */
export function showFormError<T extends FieldValues>(
  setError: UseFormSetError<T>,
  fieldNames: readonly Path<T>[],
  error: unknown,
): void {
  const fields = error instanceof ApiError ? error.fields : {};
  const known = fieldNames.filter((name) => fields[name]);
  if (known.length === 0) {
    setError('root', { message: describeError(error) });
    return;
  }
  known.forEach((name) => setError(name, { message: fields[name] }));
}
