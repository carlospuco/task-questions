import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonicModule, ModalController, ToastController,
  AlertController, IonItemSliding,
} from '@ionic/angular';
import { TaskService } from '../services/task.service';
import { Task, TaskStats, PriorityLevel, PRIORITY_CONFIG } from '../models/task.model';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, IonicModule],
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit {
  tasks: Task[] = [];
  stats?: TaskStats;
  isLoading = false;
  filterCompleted?: boolean = undefined;
  filterPriority?: PriorityLevel;
  readonly priorityConfig = PRIORITY_CONFIG;
  readonly priorityLevels = Object.keys(PRIORITY_CONFIG) as PriorityLevel[];

  constructor(
    private taskService: TaskService,
    private modalCtrl: ModalController,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController,
  ) {}

  ngOnInit() {
    this.loadTasks();
    this.loadStats();
  }

  loadTasks() {
    this.isLoading = true;
    this.taskService.getTasks(this.filterCompleted, this.filterPriority).subscribe({
      next: (tasks) => { this.tasks = tasks; this.isLoading = false; },
      error: () => { this.toast('Error al cargar tareas', 'danger'); this.isLoading = false; },
    });
  }

  loadStats() {
    this.taskService.getStats().subscribe({ next: (s) => (this.stats = s) });
  }

  async openCreateModal() {
    const modal = await this.modalCtrl.create({
      component: TaskFormComponent,
      breakpoints: [0, 0.75, 1],
      initialBreakpoint: 0.75,
    });
    await modal.present();
    const { data, role } = await modal.onWillDismiss();
    if (role === 'confirm' && data) {
      this.taskService.createTask(data).subscribe({
        next: () => { this.loadTasks(); this.loadStats(); this.toast('Tarea creada', 'success'); },
        error: () => this.toast('Error al crear tarea', 'danger'),
      });
    }
  }

  async openEditModal(task: Task, slidingItem: IonItemSliding) {
    await slidingItem.close();
    const modal = await this.modalCtrl.create({
      component: TaskFormComponent,
      componentProps: { editTask: task },
      breakpoints: [0, 0.75, 1],
      initialBreakpoint: 0.75,
    });
    await modal.present();
    const { data, role } = await modal.onWillDismiss();
    if (role === 'confirm' && data) {
      this.taskService.updateTask(task.id, data).subscribe({
        next: () => { this.loadTasks(); this.loadStats(); this.toast('Tarea actualizada', 'success'); },
        error: () => this.toast('Error al actualizar', 'danger'),
      });
    }
  }

  toggleComplete(task: Task, slidingItem?: IonItemSliding) {
    slidingItem?.close();
    this.taskService.toggleComplete(task.id).subscribe({
      next: () => { this.loadTasks(); this.loadStats(); },
      error: () => this.toast('Error al actualizar', 'danger'),
    });
  }

  async confirmDelete(task: Task, slidingItem: IonItemSliding) {
    await slidingItem.close();
    const alert = await this.alertCtrl.create({
      header: 'Eliminar tarea',
      message: `¿Eliminar "${task.title}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.taskService.deleteTask(task.id).subscribe({
              next: () => { this.loadTasks(); this.loadStats(); this.toast('Tarea eliminada'); },
              error: () => this.toast('Error al eliminar', 'danger'),
            });
          },
        },
      ],
    });
    await alert.present();
  }

  setFilter(completed?: boolean) {
    this.filterCompleted = completed;
    this.loadTasks();
  }

  setPriorityFilter(priority?: PriorityLevel) {
    this.filterPriority = priority;
    this.loadTasks();
  }

  trackById(_: number, task: Task) {
    return task.id;
  }

  private async toast(message: string, color = 'medium') {
    const t = await this.toastCtrl.create({ message, duration: 2000, color, position: 'bottom' });
    await t.present();
  }
}
