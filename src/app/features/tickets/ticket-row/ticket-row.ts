import { Component, input, output, computed } from '@angular/core';
import { Ticket, TicketStatus } from '../ticket';
import TicketPriorityBadge from '../ticket-priority-badge/ticket-priority-badge';

const STATUS_DESC: Record<TicketStatus, string> = {
  new: "To do",
  progress: "In implementation",
  done: "In acceptance"
};

@Component({
  selector: 'app-ticket-row',
  imports: [TicketPriorityBadge],
  styles: [`
    .ticket-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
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
      margin-left: auto;
      margin-right: 2rem;
    }
    em {
      color: grey;
    }
  `],
  template: `
      @let t = ticket();
      <div class="ticket-row">
          <span>Ticket #{{t.id}}: <strong>{{t.title}}</strong></span>
          <app-ticket-priority-badge [priority]="t.priority"/>
          @if (t.status !== 'done') {
          <span>{{ status() }}</span>
          } @else {
          <em>{{status()}}</em>
          }
          @switch (t.status) {
            @case ('new') {
                <button type="button" class="btn btn-sm btn-outline-primary" (click)="advance.emit(t)">Start</button>
            }
            @case ('progress') {
                <button type="button" class="btn btn-sm btn-outline-primary" (click)="advance.emit(t)">Resolve</button>
            }
            @case ('done') {
                <button disabled>Completed</button>
            }
            @default never;
          }
      </div>
  `,
})
export default class TicketRow {
  readonly ticket = input.required<Ticket>();
  readonly advance = output<Ticket>();
  protected readonly status = computed(() => STATUS_DESC[this.ticket().status]);
}
