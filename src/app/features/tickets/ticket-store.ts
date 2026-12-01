import { httpResource } from '@angular/common/http';
import { Ticket } from './ticket';

export default class TicketStore {

  private readonly resource = httpResource<Ticket[]>(() => '/api/tickets', {defaultValue: []});

}
