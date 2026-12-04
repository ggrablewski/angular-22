import {Component, input} from '@angular/core';
import {Metrics} from './metrics';

@Component({
  selector: 'app-status-chart',
  template: `
    <div class="row gap-4">
      <div class="card text-bg-secondary mb-3" style="max-width: 18rem;">
        <div class="card-body">
          <h5 class="card-title">Total tickets</h5>
          <p class="card-text">{{metrics().tickets}}</p>
        </div>
      </div>
      <div class="card text-bg-secondary mb-3" style="max-width: 18rem;">
        <div class="card-body">
          <h5 class="card-title">Closed tickets</h5>
          <p class="card-text">{{metrics().closed}}</p>
        </div>
      </div>
      <div class="card text-bg-warning mb-3" style="max-width: 18rem;">
        <div class="card-body">
          <h5 class="card-title">Tickets in progress</h5>
          <p class="card-text">{{metrics().inprogress}}</p>
        </div>
      </div>
      <div class="card text-bg-primary mb-3" style="max-width: 18rem;">
        <div class="card-body">
          <h5 class="card-title">Unassigned</h5>
          <p class="card-text">{{metrics().unassigned}}</p>
        </div>
      </div>
    </div>
  `,
})
export default class StatusChart {

  readonly metrics = input.required<Metrics>();

}
