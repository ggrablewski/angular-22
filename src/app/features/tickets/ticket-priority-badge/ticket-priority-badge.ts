import { Component, input, computed } from '@angular/core';
import { TicketPriority } from '../ticket';

const PILL: Record<TicketPriority, {class: string, text: string}> = {
  high: {class: "badge rounded-pill text-bg-danger", text: "High"},
  medium: {class: "badge rounded-pill text-bg-warning", text: "Medium"},
  low: {class: "badge rounded-pill text-bg-info", text: "Low"}
};

@Component({
  selector: 'app-ticket-priority-badge',
  template: `
    <span class="{{badge().class}}">{{badge().text}}</span>
  `,
})
export default class TicketPriorityBadge {
  readonly priority = input.required<TicketPriority>();
  protected readonly badge = computed(() => PILL[this.priority()]);
}
