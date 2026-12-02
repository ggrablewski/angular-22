import { Component, input } from '@angular/core';
import TicketPriorityBadge from '../ticket-priority-badge/ticket-priority-badge';
import { Ticket, STATUS_DESC } from '../ticket';
import { httpResource } from '@angular/common/http';

@Component({
  selector: 'app-ticket-detail',
  imports: [TicketPriorityBadge],
  styles: [`
    span {
      margin-left: 0.5rem;
    }
    em {
      margin-left: 0.5rem;
      color: grey;
    }
  `],
  template: `
    @if (ticket.error(); as error) {
      <div class="alert alert-danger" role="alert">
        <h1 class="h5">Ticket #{{ id() }} could not be loaded</h1>
        <p class="mb-2">{{ error.message }}</p>
        <button type="button" class="btn btn-sm btn-outline-danger" (click)="ticket.reload()"> Retry </button>
      </div>
    } @else if (ticket.hasValue()) {
      @let t = ticket.value();
      <div class="card">
        <div class="card-header">
          <span class="d-flex align-items-center">
            <strong class="fs-5">Ticket #{{ t.id }}</strong>
            <span class="ms-auto d-flex align-items-center gap-5">
              @if (t.status !== 'done') {
                <span>{{ STATUS_DESC[t.status] }}</span>
              } @else {
                <em>{{ STATUS_DESC[t.status] }}</em>
              }
              <app-ticket-priority-badge [priority]="t.priority" />
            </span>
          </span>
        </div>
        <div class="card-body">
          <h5 class="card-title">{{t.title}}</h5>
          <p class="card-text">{{t.description}}</p>
          <em class="card-text">{{t.assignee ?? 'Unassigned'}}</em>
        </div>
      </div>
    }
  `,
})
export default class TicketDetail {

  readonly STATUS_DESC = STATUS_DESC;

  readonly id = input.required<string>();
  protected readonly ticket = httpResource<Ticket>(() => `/api/tickets/${this.id()}`);

}
