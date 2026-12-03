import { Component } from '@angular/core';
import { httpResource } from '@angular/common/http';
import {EMPTY_METRICS, Metrics} from './metrics';
import StatusChart from './status-chart';

@Component({
  selector: 'app-dashboard',
  imports: [StatusChart],
  template: `<h1 class="h3">Operations overview</h1>
    @defer (on viewport; hydrate on viewport) {
      <app-status-chart [metrics]="metricsValue" />
    } @placeholder (minimum 300ms) {
      <div class="placeholder-glow">
      <span class="placeholder col-12 mb-2"></span>
      <span class="placeholder col-12 mb-2"></span>
      <span class="placeholder col-12"></span>
      </div>
    } @loading (after 100ms; minimum 300ms) {
      <div class="spinner-border spinner-border-sm" role="status">
      <span class="visually-hidden">Loading chart</span>
      </div>
    } @error {
      <div class="alert alert-warning mb-0">The chart could not be loaded.</div>
    }
  `,
})
export default class Dashboard {

  protected readonly metricsResource = httpResource<Metrics>(() => '/api/metrics', {defaultValue: EMPTY_METRICS});
  protected readonly metricsValue = this.metricsResource.value();

}
