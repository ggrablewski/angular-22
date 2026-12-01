import { Component, input } from '@angular/core';

@Component({
  selector: 'app-ticket-detail',
  template: `<h1 class="h3">Ticket #{{ id() }}</h1>`,
})
export default class TicketDetail {
  readonly id = input.required<string>();
}
