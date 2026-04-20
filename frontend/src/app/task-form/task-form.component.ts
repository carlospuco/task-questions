import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ModalController } from '@ionic/angular';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Task, TaskCreate, PriorityLevel, PRIORITY_CONFIG } from '../models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, IonicModule, ReactiveFormsModule],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-button color="light" fill="clear" (click)="dismiss()">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" style="width:22px;height:22px">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </ion-button>
        </ion-buttons>
        <ion-title class="modal-title">{{ editTask ? 'Editar Tarea' : 'Nueva Tarea' }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <form [formGroup]="form">

        <div class="field-group">
          <label class="field-label">Título *</label>
          <ion-input
            class="field-input"
            formControlName="title"
            placeholder="¿Qué necesitas hacer?"
            clearInput
          ></ion-input>
          <p class="error-msg" *ngIf="form.get('title')?.invalid && form.get('title')?.touched">
            El título es requerido
          </p>
        </div>

        <div class="field-group">
          <label class="field-label">Descripción</label>
          <ion-textarea
            class="field-input"
            formControlName="description"
            placeholder="Detalles opcionales..."
            rows="3"
            autoGrow
          ></ion-textarea>
        </div>

        <div class="field-group">
          <label class="field-label">Prioridad</label>
          <ion-select
            class="field-input priority-select"
            formControlName="priority"
            interface="action-sheet">
            <ion-select-option *ngFor="let p of priorities" [value]="p.value">
              {{ p.label }}
            </ion-select-option>
          </ion-select>
        </div>

        <div class="priority-preview">
          <ion-chip [color]="selectedPriorityConfig.color" class="preview-chip">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;margin-right:6px">
              <polyline *ngIf="form.get('priority')?.value === 'low'"    points="6 9 12 15 18 9"/>
              <line    *ngIf="form.get('priority')?.value === 'medium'"  x1="5" y1="12" x2="19" y2="12"/>
              <polyline *ngIf="form.get('priority')?.value === 'high'"   points="6 15 12 9 18 15"/>
            </svg>
            <ion-label>{{ selectedPriorityConfig.label }}</ion-label>
          </ion-chip>
        </div>

        <ion-button
          expand="block"
          color="primary"
          (click)="submit()"
          [disabled]="form.invalid"
          class="save-btn">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;margin-right:8px">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="9 12 11 14 15 10"/>
          </svg>
          {{ editTask ? 'Actualizar Tarea' : 'Guardar Tarea' }}
        </ion-button>

      </form>
    </ion-content>
  `,
  styles: [`
    .modal-title {
      text-align: center;
      font-weight: 700;
      letter-spacing: 0.5px;
      font-size: 1.1rem;
    }

    .field-group {
      margin-bottom: 16px;
    }

    .field-label {
      display: block;
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: var(--ion-color-primary);
      margin-bottom: 6px;
      padding-left: 4px;
    }

    .field-input {
      --background: var(--ion-color-step-50, #f8f8f8);
      --border-radius: 10px;
      --padding-start: 14px;
      --padding-end: 14px;
      --padding-top: 10px;
      --padding-bottom: 10px;
      border-radius: 10px;
      border: 1.5px solid var(--ion-color-step-150, #e0e0e0);
      display: block;
      font-size: 0.95rem;
    }

    .priority-select {
      width: 100%;
    }

    .error-msg {
      color: var(--ion-color-danger);
      font-size: 0.78rem;
      margin: 4px 0 0 4px;
    }

    .priority-preview {
      display: flex;
      justify-content: center;
      margin: 8px 0 20px;
    }

    .preview-chip {
      font-size: 0.95rem;
      padding: 10px 22px;
      height: auto;
      font-weight: 600;
    }

    .save-btn {
      margin: 0 0 24px;
      height: 54px;
      font-size: 1rem;
      font-weight: 700;
      letter-spacing: 0.5px;
      --border-radius: 14px;
    }
  `]
})
export class TaskFormComponent implements OnInit {
  @Input() editTask?: Task;

  form!: FormGroup;
  priorities = Object.entries(PRIORITY_CONFIG).map(([value, cfg]) => ({
    value: value as PriorityLevel,
    label: cfg.label,
  }));

  constructor(private fb: FormBuilder, private modalCtrl: ModalController) {}

  ngOnInit() {
    this.form = this.fb.group({
      title: [this.editTask?.title ?? '', [Validators.required, Validators.maxLength(200)]],
      description: [this.editTask?.description ?? ''],
      priority: [this.editTask?.priority ?? 'medium'],
    });
  }

  get selectedPriorityConfig() {
    const p = this.form.get('priority')?.value as PriorityLevel;
    return PRIORITY_CONFIG[p] ?? PRIORITY_CONFIG['medium'];
  }

  dismiss() {
    this.modalCtrl.dismiss(null, 'cancel');
  }

  submit() {
    if (this.form.invalid) return;
    this.modalCtrl.dismiss(this.form.value as TaskCreate, 'confirm');
  }
}
