import { Component, model } from '@angular/core';
import { TicketStatus } from '../tickets/ticket';

@Component({
  selector: 'app-status-filter',
  template: `
      @for (option of options; track option.value) {
        @let selected = value() === option.value;
        <button
            type="button"
            class="btn btn-outline-secondary"
            [class.active]="selected"
            [attr.aria-pressed]="selected"
            (click)="value.set(option.value)">
            {{ option.label }}
        </button>
      }
  `,
})
export class StatusFilter {
  // model() = input + output in one (valueChange)
  readonly value = model<StatusFilterValue>('all');

  protected readonly options: { value: StatusFilterValue; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'new', label: 'New' },
    { value: 'progress', label: 'In progress' },
    { value: 'done', label: 'Done' },
  ];
}

export type StatusFilterValue = TicketStatus | 'all';
