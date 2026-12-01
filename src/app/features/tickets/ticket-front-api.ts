import { Ticket } from "./ticket";
import { Service, inject, Signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';

@Service()
export class TicketFrontApi {
  private readonly http = inject(HttpClient);

  search(query: string): Observable<Ticket[]> {
    return this.http.get<Ticket[]>('/api/tickets', { params: { q: query } });
  }

  searchSignal(query: string): Signal<Ticket[]> {
    return toSignal(
      this.search(query),
      { initialValue: [] }
    );
  }

  create(draft: Pick<Ticket, 'title' | 'description' | 'priority'>): Observable<Ticket> {
    return this.http.post<Ticket>('/api/tickets', draft);
  }

  update(id: number, changes: Partial<Pick<Ticket, 'status' | 'assignee'>>): Observable<Ticket> {
    return this.http.patch<Ticket>(`/api/tickets/${id}`, changes);
  }
}
