import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Ticket } from '../ticket';

@Component({
  selector: 'app-ticket-row',
  imports: [RouterLink],
  styles: [`
    .ticket-row {
      margin-top: 1rem;
      margin-bottom: 1rem;
      border: 3px solid darkblue;
      border-radius: 6px;
    };
    button {
      margin: 0.5rem 2rem 0.5rem 2rem;
    };
    span {
      margin-left: 0.5rem;
    }
  `],
  template: `
      @let t = ticket();
      <div class="ticket-row">
          <span>Ticket #{{ t.id }}: <strong>{{t.title}}</strong></span>
          @if (t.status !== 'done') {
          <button type="button" class="btn btn-sm btn-outline-primary" (click)="advance.emit(t)">
          {{ t.status === 'new' ? 'Start' : 'Resolve' }}
          </button>
          } @else {
          <button disabled>Completed</button>
          }
      </div>
  `,
})
export default class TicketRow {
  readonly ticket = input.required<Ticket>();
  readonly advance = output<Ticket>();
}
