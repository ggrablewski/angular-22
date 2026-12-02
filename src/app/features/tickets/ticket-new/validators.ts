import { SchemaPath, validate } from '@angular/forms/signals';

const PHONE = /^\+?[0-9 ]{9,15}$/;

export function phoneNumber(
  path: SchemaPath<string>,
  message = 'Accepted phone number format: +XX XXX XXX XXX.',
) {
  validate(path, ({ value }) =>
    value() && !PHONE.test(value()) ? { kind: 'phoneNumber', message } : undefined,
  );
}

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function emailAddress(
  path: SchemaPath<string>,
  message = 'Accepted e-mails are: XXX@XXX.XXX.',
) {
  validate(path, ({ value }) =>
    value() && !EMAIL.test(value()) ? { kind: 'emailAddress', message } : undefined,
  );
}
