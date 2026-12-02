import { Component, signal, inject } from '@angular/core';
import { Ticket } from './ticket';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';
import { TicketFrontApi } from './ticket-front-api';
import { RouterLink } from '@angular/router';

type SearchState = { kind: 'idle' } | { kind: 'loading' } | { kind: 'done'; tickets: Ticket[] } | { kind: 'error' };

@Component({
  selector: 'app-ticket-quickSearch',
  imports: [RouterLink],
  template: `
    <input #quickSearch type="search"
           class="form-control me-2" placeholder="ticket quick search" aria-label="filter tickets with text"
           [value]="query()"
           (input)="query.set(quickSearch.value)"
           (keydown.escape)="query.set('')"
    >
    @let s = state();
    @if (s.kind !== 'idle') {
      <div class="dropdown-menu show w-100 mt-1" role="status">
        @switch (s.kind) {
          @case ('loading') {
            <span class="dropdown-item-text"><span class="spinner-border spinner-border-sm"></span> Searching…</span>
          }
          @case ('error') {
            <span class="dropdown-item-text text-danger">Search is unavailable, try again.</span>
          }
          @case ('done') {
            @for (t of s.tickets; track t.id) {
                <a class="dropdown-item text-truncate" (click)="query.set('')" [routerLink]="['/tickets', t.id]">
                  #{{ t.id }} {{ t.title }}
                </a>
            } @empty {
                <span class="dropdown-item-text text-body-secondary">No results</span>
            }
          }
        }
      </div>
    }
  `,
})
export class QuickSearch {

  private readonly api = inject(TicketFrontApi);

  protected readonly query = signal('');
  protected readonly state = toSignal(
    toObservable(this.query).pipe(
      map((q) => q.trim()),
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((q) =>
        q.length < 2
          ? of<SearchState>({kind: 'idle'})
          : this.api.search(q).pipe(
            map((tickets): SearchState => ({kind: 'done', tickets})),
            catchError(() => of<SearchState>({kind: 'error'})),
            startWith<SearchState>({kind: 'loading'}),
          ),
      ),
    ),
    {initialValue: {kind: 'idle'}},
  );

}
