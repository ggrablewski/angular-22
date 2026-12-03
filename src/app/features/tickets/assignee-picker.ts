import {Component, computed, model} from '@angular/core';
import { Listbox, Option } from '@angular/aria/listbox';
import { TEAM } from './ticket';

@Component({
  imports: [Listbox, Option],
  template: `
    <ul ngListbox class="list-group" aria-label="Assignee"
        selectionMode="explicit"
        [value]="selection()"
        (valueChange)="assignee.set($event[0])"
    >
      @for (person of team; track person) {
        <li ngOption
            [value]="person"
            [label]="person"
            class="list-group-item list-group-item-action"
            [class.active]="person === assignee()"
        >{{ person }}</li>
      }
    </ul>
  `,
})
export class AssigneePicker {
  readonly assignee = model<string>();
  protected readonly team = TEAM;
  // listbox works with an array (multi-select); we have one person
  protected readonly selection = computed(() => {
    const person = this.assignee();
    return person ? [person] : [];
  });
}
