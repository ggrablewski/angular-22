import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  Injector,
  inject,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import {Ticket, TicketStatus} from '../ticket';
import TicketRow from '../ticket-row/ticket-row';
import { TicketFrontApi } from '../ticket-front-api';
import { StatusFilter, StatusFilterValue } from './status-filter';
import { TicketStore } from '../ticket-store';

const PAGE_SIZE = 4;
const STORAGE_KEY = 'opsboard.ticket-filters';
const NEXT_STATUS: Record<TicketStatus, TicketStatus> = {
  new: 'progress',
  progress: 'done',
  done: 'done',
};

@Component({
  selector: 'app-ticket-list',
  providers: [TicketStore],
  imports: [TicketRow, StatusFilter],
  host: { '(document:keydown)': 'focusSearchOnSlash($event)' },
  template: `
    <nav class="navbar navbar-light bg d-flex flex-wrap align-items-center gap-3 mb-3">
      <h1 class="h3">Tickets</h1>
      <div class="container-fluid">
        <form class="d-flex">
          <input #search type="search"
                 class="form-control me-2" placeholder="text sequence" aria-label="filter tickets with text"
                 [value]="query()"
                 (input)="query.set(search.value)"
          >
          <button class="btn btn-outline-success" type="submit">Search</button>
        </form>
        <app-status-filter [(value)]="status"/>
      </div>
    </nav>
<!--    @if (tickets.error()) {-->
    @if (store.error()) {
      <div class="alert alert-danger" role="alert">
      Could not load tickets
      <button
      type="button"
      class="btn btn-sm btn-outline-danger mx-4"
      (click)="store.reload()"
      >
      Retry
      </button>
      </div>
<!--    } @else if (tickets.isLoading() && !tickets.hasValue()) {-->
    } @else if (store.loading()) {
      <div class="list-group mb-3 placeholder-glow" aria-busy="true">
      @for (i of placeholders; track i) {
        <div class="list-group-item"><span class="placeholder col-8"></span></div>
      }
      </div>
    } @else {
      <ul class="ticket-list">
        @for (ticket of pageTickets(); track ticket.id) {
        <li><app-ticket-row
          [ticket]="ticket" (advance)="advance($event)"
          animate.enter="row-enter"
          animate.leave="row-leave"
        /></li>
        } @empty {
          <div class="alert alert-danger" role="alert">
            <i class="bi bi-inbox fs-1 d-block"></i>
            <span>No ticket matches the selected criteria.</span>
            <button type="button" class="btn btn-link mx-4" (click)="clearFilters()">
              Clear filters
            </button>
          </div>
        }
      </ul>
      @if (pageCount() > 1) {
          <nav aria-label="Ticket pages">
          <ul class="pagination pagination-sm">
              @for (p of pages(); track p) {
                  <li class="page-item" [class.active]="p === page()">
                  <button type="button" class="page-link" (click)="page.set(p)">{{ p }}</button>
                  </li>
              }
          </ul>
          </nav>
      }
    }
  `,
})
export default class TicketList {

  private readonly injector = inject(Injector);
  private readonly ticketFrontApi = inject(TicketFrontApi);
  protected readonly store = inject(TicketStore);

  // protected readonly tickets = this.ticketFrontApi.resource;
  protected readonly tickets = this.store.tickets;

  protected readonly query = signal('');
  protected readonly status = signal<StatusFilterValue>('all');

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const status = this.status();
    // return this.tickets.value()
    return this.tickets()
      .filter(t => (status === 'all' || t.status === status) && t.title.toLowerCase().includes(q));
  });

  protected readonly page = linkedSignal( () => {
    this.query();
    this.status();
    return 1;
  });

  protected readonly placeholders = Array(PAGE_SIZE);
  protected readonly pageCount = computed(() => Math.ceil(this.filtered().length / PAGE_SIZE));
  protected readonly pages = computed(() =>
    Array.from({ length: this.pageCount() }, (_, i) => i + 1),
  );

  protected readonly pageTickets = computed(() => {
    const start = (this.page() - 1) * PAGE_SIZE;
    return this.filtered().slice(start, start + PAGE_SIZE);
  });

  private readonly searchInput = viewChild.required<ElementRef<HTMLInputElement>>('search');

  constructor() {

    // this.tickets.reload();
    // this.store.reload();

    // localStorage exists only in the browser. afterNextRender() never runs on the server and runs
    // after hydration, so the server HTML and the first client render stay identical.
    afterNextRender(() => {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
      this.query.set(saved.query ?? '');
      this.status.set(saved.status ?? 'all');
      effect(
        () =>
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({query: this.query(), status: this.status()}),
          ),
        {injector: this.injector},
      );
    });
  }

  // protected advance(ticket: Ticket): void {
  //   const status: TicketStatus = NEXT_STATUS[ticket.status];
  //   this.ticketFrontApi.update(ticket.id, { status }).subscribe();
  // }

  protected advance(ticket: Ticket): void {
    this.store.update(ticket.id, {
      status: NEXT_STATUS[ticket.status],
    });
  }

  protected focusSearchOnSlash(event: KeyboardEvent): void {
    const typing =
      event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement;
    if (event.key === '/' && !typing) {
      event.preventDefault();
      this.searchInput().nativeElement.focus();
    }
  }

  protected clearFilters(): void {
    this.query.set('');
    this.status.set('all');
  }

}
