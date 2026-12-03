import {Component, inject, signal, computed} from '@angular/core';
import {EMPTY_DRAFT, TicketDraft, ticketDraftSchema} from './ticket-form';
import {form, FormRoot, FormField} from '@angular/forms/signals';
import {firstValueFrom} from 'rxjs';
import {Router} from '@angular/router';
import {HttpErrorResponse} from '@angular/common/http';
import {TicketFrontApi} from '../ticket-front-api';
import { FieldErrors } from './field-errors';
import TicketPriorityBadge from '../ticket-priority-badge/ticket-priority-badge';
import {Ticket} from '../ticket';
import { tickets } from '../../../../ticket-store';

const STEPS = ['Problem', 'Reporter', 'Impact', 'Review'] as const;

@Component({
  selector: 'app-new-ticket',
  imports: [FormRoot, FormField, FieldErrors, TicketPriorityBadge],
  styles: [`
    app-ticket-priority-badge {
      margin-left: 3rem;
  }
    dt {
      margin-bottom: 1rem
    }
  `],
  template: `<h1 class="h3">New ticket</h1>

  <ul class="nav nav-pills mb-4">
    @for (stepName of listOfSteps; track stepName; let s = $index) {
      <li class="nav-item">
        <button
          type="button"
          class="nav-link"
          (click)="changeStep(s)"
        >{{stepName}}
        </button>
      </li>
    }
  </ul>

  <form [formRoot]="form" class="card">

    <div class="card-body">
    @switch (currentStep()) {
      @case(form.basics) {
        <div class="mb-3">
            <label class="form-label" for="title">Title</label>
            <input id="title" class="form-control" [formField]="form.basics.title" />
            <app-field-errors [field]="form.basics.title()" />
          </div>
          <div class="mb-3">
            <label class="form-label" for="description">Description</label>
            <textarea
              id="description"
              rows="4"
              class="form-control"
              [formField]="form.basics.description"
            ></textarea>
            <app-field-errors [field]="form.basics.description()" />
          </div>
          <label class="form-label" for="priority">Priority</label>
          <select id="priority" class="form-select w-auto" [formField]="form.basics.priority" >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
      }

      @case (form.reporter) {
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label" for="name">Name</label>
            <input id="name" class="form-control" [formField]="form.reporter.name" />
            <app-field-errors [field]="form.reporter.name()" />
          </div>
          <div class="col-md-6">
            <label class="form-label" for="email">Email</label>
            <input
              id="email"
              type="email"
              class="form-control"
              [formField]="form.reporter.email"
            />
            <app-field-errors [field]="form.reporter.email()" />
          </div>
          <div class="col-md-6">
            <label class="form-label" for="channel">Preferred contact</label>
            <select
              id="channel"
              class="form-select"
              [formField]="form.reporter.preferredChannel"
            >
              <option value="email">Email</option>
              <option value="phone">Phone</option>
            </select>
          </div>
          <div class="col-md-6">
            <label class="form-label" for="phone">Phone</label>
            <input
              id="phone"
              type="tel"
              class="form-control"
              [formField]="form.reporter.phone"
            />
            <app-field-errors [field]="form.reporter.phone()" />
          </div>
        </div>
      }

      @case (form.impact) {
        <div class="form-check form-switch mb-3">
          <input
            id="down"
            type="checkbox"
            class="form-check-input"
            [formField]="form.impact.serviceDown"
          />
          <label class="form-check-label" for="down">Service is down</label>
        </div>
        <div class="mb-3">
          <label class="form-label" for="users">Affected users</label>
          <input
            id="users"
            type="number"
            class="form-control w-auto"
            [formField]="form.impact.affectedUsers"
          />
          <app-field-errors [field]="form.impact.affectedUsers()" />
        </div>

        <fieldset class="mb-3">
          <legend class="form-label fs-6">Affected services</legend>
          @for (service of form.impact.services; track service; let i = $index) {
            <div class="input-group mb-2">
              <input
                class="form-control"
                [attr.aria-label]="'Service ' + (i + 1)"
                [formField]="service.name"
              />
              <button
                type="button"
                class="btn btn-outline-danger"
                aria-label="Remove service"
                (click)="removeService(i)"
              >
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
          }
          <app-field-errors [field]="form.impact.services()" />
          <button type="button" class="btn btn-sm btn-outline-secondary" (click)="addService()" >
            <i class="bi bi-plus"></i> Add service
          </button>
        </fieldset>

        <div class="form-check form-switch mb-2">
          <input
            id="wa"
            type="checkbox"
            class="form-check-input"
            [formField]="form.impact.workaroundAvailable"
          />
          <label class="form-check-label" for="wa">A workaround exists</label>
        </div>
        @if (!form.impact.workaround().hidden()) {
          <textarea
            class="form-control"
            rows="2"
            aria-label="Workaround"
            [formField]="form.impact.workaround"
          ></textarea>
          <app-field-errors [field]="form.impact.workaround()" />
        }
      }

      @case (form) {
        @let nt = form().value();
        <dl class="row mb-0">
          <dt class="col-sm-3">Title</dt>
          <dd class="col-sm-9">{{nt.basics.title}}
            <app-ticket-priority-badge [priority]="nt.basics.priority" />
          </dd>
          <dt class="col-sm-3">Reporter</dt>
          <dd class="col-sm-9">{{nt.reporter.name}}</dd>
          <dt class="col-sm-3">Impact</dt>
          <dd class="col-sm-9">{{nt.impact.affectedUsers}} users</dd>
        </dl>
        <div class="alert alert-warning mt-3 mb-0" role="alert">
          <button type="button" class="btn btn-link p-0 align-baseline" (click)="step.set(0)" >
            Review and correct
          </button>
        </div>
      }
    }
    </div>

    <div class="card-footer d-flex gap-2">
      <button
        type="button"
        class="btn btn-secondary"
        [disabled]="currentStep()().pending() || currentStep()===form.basics"
        (click)="previous()"
      >Previous</button>
      <button
        type="button"
        class="btn btn-primary ms-auto"
        [disabled]="currentStep()().pending() || currentStep()===form"
        (click)="next()"
      >Next</button>
      <button type="submit" class="btn btn-success ms-auto"
              [disabled]="form().submitting() || currentStep() !== form"
      >
        @if (form().submitting()) {
          <span class="spinner-border spinner-border-sm"></span>
        }
        Create ticket
      </button>
    </div>
  </form>
  `,
})
export default class TicketNew {

  private readonly router = inject(Router);
  private readonly api = inject(TicketFrontApi);

  private readonly draft = signal<TicketDraft>(structuredClone(EMPTY_DRAFT));
  private readonly saved = signal(false);

  protected readonly form = form(this.draft, ticketDraftSchema, {
    submission: {
      // Runs only when the whole form is valid.
      action: async (root) => {
        const { basics } = root().value();
        try {
          const ticket = await firstValueFrom(this.api.create(basics));
          this.saved.set(true); // let the canDeactivate guard pass
          await this.router.navigate(['/tickets', ticket.id]);
          tickets.push({
            id: ticket.id,
            title: basics.title,
            description: basics.description,
            status: 'new',
            priority: basics.priority,
          } satisfies Ticket);

          return undefined;
        } catch (e) {
          if (e instanceof HttpErrorResponse && e.status === 422) {
            // server validation: the error lands on the title field
            return { fieldTree: root.basics.title, kind: 'server', message: e.error.errors[0].message };
          }
          throw e;
        }
      },
    },
  });

  readonly hasUnsavedChanges = computed(() => this.form().dirty() && !this.saved());

  protected readonly serviceNames = computed(() =>
    this.form.impact
      .services()
      .value()
      .map(s => s.name)
      .join(', '),
  );

  protected readonly listOfSteps = STEPS;
  protected readonly step = signal(0);

  protected readonly currentStep = computed(
    () => [this.form.basics, this.form.reporter, this.form.impact, this.form][this.step()],
  );

  protected changeStep(s: number) {
    const current = this.currentStep();
    current().markAsTouched();
    if (current().valid()) {
      this.step.set(s);
    }
  }

  protected previous(): void {
    this.step.update(s => Math.max(0, s - 1) );
  }

  protected next(): void {
    const current = this.currentStep();
    current().markAsTouched();
    if (current().valid()) {
      this.step.update(s => Math.min(STEPS.length - 1, s + 1));
    }
  }

  addService(): void {
    this.form.impact.services().value
      .update(list => [...list, { name: '' }]);
  }

  removeService(index: number): void {
    this.form.impact.services().value
      .update(list => list.filter((_, i) => i !== index));
  }

}
