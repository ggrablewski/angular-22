import { Component, input, output, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import {STATUS_DESC, Ticket } from '../ticket';
import TicketPriorityBadge from '../ticket-priority-badge/ticket-priority-badge';

@Component({
  selector: 'app-ticket-row',
  imports: [TicketPriorityBadge ],
  styles: [`
    .ticket-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: 1rem;
      margin-bottom: 1rem;
      border: 3px solid darkblue;
      border-radius: 6px;
      width: 100%;
      background-color: transparent;
    }
    button {
      margin: 0.5rem 1em 0.5rem 1rem;
    }
    app-ticket-priority-badge {
      margin-left: auto;
      margin-right: 1rem;
    }
    span {
      margin-left: 0.5rem;
    }
    em {
      margin-left: 0.5rem;
      color: grey;
    }
  `],
  template: `
      @let t = ticket();
      <div class="ticket-row">
        <button class="btn btn-outline-secondary shadow-sm" (click)="openTicket(t.id)">
          <span>Ticket #{{t.id}}: <strong>{{t.title}}</strong> </span>
        </button>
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
  private readonly router = inject(Router);

  readonly ticket = input.required<Ticket>();
  readonly advance = output<Ticket>();
  protected readonly status = computed(() => STATUS_DESC[this.ticket().status]);

  openTicket(id: number): void {
    this.router.navigate(['/tickets', id]);
  }
}
