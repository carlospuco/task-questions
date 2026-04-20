import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Task, TaskCreate, TaskUpdate, TaskStats, PriorityLevel } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly base = `${environment.apiUrl}/tasks`;

  constructor(private http: HttpClient) {}

  getTasks(completed?: boolean, priority?: PriorityLevel): Observable<Task[]> {
    let params = new HttpParams();
    if (completed !== undefined) params = params.set('completed', String(completed));
    if (priority) params = params.set('priority', priority);
    return this.http.get<Task[]>(this.base, { params });
  }

  getTask(id: number): Observable<Task> {
    return this.http.get<Task>(`${this.base}/${id}`);
  }

  createTask(task: TaskCreate): Observable<Task> {
    return this.http.post<Task>(this.base, task);
  }

  updateTask(id: number, updates: TaskUpdate): Observable<Task> {
    return this.http.put<Task>(`${this.base}/${id}`, updates);
  }

  toggleComplete(id: number): Observable<Task> {
    return this.http.patch<Task>(`${this.base}/${id}/complete`, {});
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  getStats(): Observable<TaskStats> {
    return this.http.get<TaskStats>(`${environment.apiUrl}/tasks/stats/summary`);
  }
}
