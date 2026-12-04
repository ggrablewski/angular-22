import {computed, inject, Service,} from '@angular/core';
import {Ticket} from "./ticket";
import {httpResource} from '@angular/common/http';
import { TicketFrontApi } from './ticket-front-api';
import { signalStore, withState, withComputed, withMethods, patchState } from '@ngrx/signals';

// state → private resource · selectors → readonly + computed() · commands → methods
@Service()
export class TicketStore {
  private readonly api = inject(TicketFrontApi);
  private readonly resource = httpResource<Ticket[]>(() => '/api/tickets', { defaultValue: [] });

  // Selectors (read-only for the outside world)
  readonly tickets = computed(() => (this.resource.hasValue() ? this.resource.value() : []));
  readonly loading = computed(() => this.resource.isLoading() && !this.resource.hasValue());
  readonly error = this.resource.error;

  readonly openCount = computed(() => this.tickets().filter(t => t.status !== 'done').length);
  readonly unassignedHigh = computed(() =>
    this.tickets().filter(t => t.priority === 'high' && !t.assignee && t.status !== 'done'),
  );

  // Commands
  reload(): void { this.resource.reload(); }

  /** Optimistic update: the UI changes at once; if the server says no, we re-fetch the truth. */
  update(id: number, changes: Partial<Pick<Ticket, 'status' | 'assignee'>>): void {
    this.resource.value.update(list => list.map((t) => (t.id === id ? { ...t, ...changes } : t)));
    this.api.update(id, changes).subscribe({ error: () => this.reload() });
  }

  added(ticket: Ticket): void {
    this.resource.value.update(list => [...list, ticket]);
  }
}
