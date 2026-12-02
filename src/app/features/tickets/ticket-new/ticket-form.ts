import { TicketPriority } from "../ticket";
import { required, schema, minLength, maxLength, validateHttp, applyEach, validate, email, hidden, min } from '@angular/forms/signals';
import { emailAddress, phoneNumber } from "./validators";

/** The form model: one nested object per wizard step. */
export interface TicketDraft {
  basics: {
    title: string;
    description: string;
    priority: TicketPriority;
  };
  reporter: {
    name: string;
    email: string;
    phone: string;
    preferredChannel: 'email' | 'phone';
  };
  impact: {
    serviceDown: boolean;
    affectedUsers: number;
    services: { name: string }[]; // dynamic list: the user adds/removes rows
    workaroundAvailable: boolean;
    workaround: string;
  };
};

export const EMPTY_DRAFT = {
  basics: {
    title: '',
    description: '',
    priority: 'low',
  },
  reporter: {
    name: '',
    email: '',
    phone: '',
    preferredChannel: 'email',
  },
  impact: {
    serviceDown: false,
    affectedUsers: 1,
    services: [{name: ''}],
    workaroundAvailable: false,
    workaround: '',
  }
} satisfies TicketDraft;

export const ticketDraftSchema = schema<TicketDraft>((t) => {
  // 1) Built-in validators
  required(t.basics.title, { message: 'Title is required.' });
  minLength(t.basics.title, 5, { message: 'At least 5 characters.' });
  maxLength(t.basics.title, 100, { message: 'At most 100 characters.' });
  required(t.basics.description, { message: 'Describe the problem.' });
  minLength(t.basics.description, 20, { message: 'At least 20 characters.' });
  required(t.reporter.name, { message: 'Reporter\'s name is required.' });

  // 2) Conditional rule: the same validator, active only `when` the condition holds
  minLength(t.basics.description, 50, {
    message: 'High priority needs at least 50 characters.',
    when: ({ valueOf }) => valueOf(t.basics.priority) === 'high',
  });

  // 3) Async rule against the server (runs only when the sync rules pass).
  //    validateHttp builds an httpResource for us: debounce + cancellation included.
  validateHttp(t.basics.title, {
    request: ({ value }) => `/api/tickets/title-check?title=${encodeURIComponent(value())}`,
    debounce: 400,
    onSuccess: (res: { duplicateOf: { id: number, title: string } | null }) =>
      res.duplicateOf
        ? { kind: 'duplicate', message: `Same title as ticket #${res.duplicateOf.id}: ${res.duplicateOf.title}.` }
        : undefined,
    onError: () => undefined, // the check is a hint – do not block the user if it fails
  });

  // 4) Cross-field rule: phone/email is required only when it is the preferred channel
  required(t.reporter.phone, {
    message: 'Phone is required for phone contact.',
    when: ({ valueOf }) => valueOf(t.reporter.preferredChannel) === 'phone',
  });
  phoneNumber(t.reporter.phone);

  // 5) E-mail validation: my own + a standard one
  required(t.reporter.email, {
    message: 'E-mail is required for e-mail contact.',
    when: ({ valueOf }) => valueOf(t.reporter.preferredChannel) === 'email',
  });
  emailAddress(t.reporter.email);
  email(t.reporter.email, { message: 'Not a valid email.' });

  // 6) applyEach(): rules for every item,
  //    also for rows added later
  min(t.impact.affectedUsers, 0, { message: 'Cannot be negative.' });
  applyEach(t.impact.services, (service) =>
    required(service.name, {
      message: 'Name the service or remove the row.',
    }),
  );

  // 7) Business rule spanning two steps: an outage for >100 users must be high priority
  validate(t.impact.affectedUsers, ({ value, valueOf }) =>
    valueOf(t.impact.serviceDown) && value() > 100 && valueOf(t.basics.priority) !== 'high'
      ? {
        kind: 'priority',
        message: 'An outage for more than 100 users must be high priority (step 1).',
      }
      : undefined,
  );

  // 8) Conditional section: hidden fields are skipped by validation
  hidden(t.impact.workaround, { when: ({ valueOf }) => !valueOf(t.impact.workaroundAvailable) });
  required(t.impact.workaround, { message: 'Description required.' });
  minLength(t.impact.workaround, 20, { message: 'At least 20 characters.' });

//   Complex forms: a sub-schema can be reused for every object of the same shape, e.g.
//   const contactSchema = schema<Contact>((c) => { required(c.name); email(c.email); });
//   apply(t.reporter, contactSchema);
//   applyWhen(t.reporter, ({ valueOf }) => valueOf(t.impact.serviceDown), contactSchema);

});
