import { Component, input, output } from '@angular/core';
import { Ticket } from '../ticket';
import TicketPriorityBadge from '../ticket-priority-badge/ticket-priority-badge';

@Component({
  selector: 'app-ticket-row',
  imports: [TicketPriorityBadge],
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
    };
    app-ticket-priority-badge {
      margin-left: 3rem;
    }
  `],
  template: `
      @let t = ticket();
      <div class="ticket-row">
          <span>Ticket #{{t.id}}: <strong>{{t.title}}</strong></span>
          <app-ticket-priority-badge [priority]="t.priority"/>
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
