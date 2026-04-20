from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import case
from typing import List, Optional
from . import models, schemas
from .database import engine, get_db
from .models import PRIORITY_ORDER

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Tareas Priorizadas API",
    description="API para gestión de tareas ordenadas por prioridad",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def priority_score(priority: str) -> int:
    return PRIORITY_ORDER.get(priority, 1)


def task_to_response(task: models.Task) -> schemas.TaskResponse:
    return schemas.TaskResponse(
        id=task.id,
        title=task.title,
        description=task.description,
        priority=task.priority,
        completed=task.completed,
        priority_score=priority_score(task.priority),
        created_at=task.created_at,
        updated_at=task.updated_at,
    )


def sort_tasks(tasks: list) -> list:
    return sorted(
        tasks,
        key=lambda t: (-PRIORITY_ORDER.get(t.priority, 1), t.created_at),
    )


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "message": "Tareas Priorizadas API"}


@app.get("/tasks", response_model=List[schemas.TaskResponse], tags=["Tasks"])
def list_tasks(
    completed: Optional[bool] = None,
    priority: Optional[schemas.PriorityLevel] = None,
    db: Session = Depends(get_db),
):
    query = db.query(models.Task)
    if completed is not None:
        query = query.filter(models.Task.completed == completed)
    if priority is not None:
        query = query.filter(models.Task.priority == priority.value)
    tasks = query.all()
    return [task_to_response(t) for t in sort_tasks(tasks)]


@app.post("/tasks", response_model=schemas.TaskResponse, status_code=status.HTTP_201_CREATED, tags=["Tasks"])
def create_task(task: schemas.TaskCreate, db: Session = Depends(get_db)):
    db_task = models.Task(
        title=task.title,
        description=task.description,
        priority=task.priority.value,
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return task_to_response(db_task)


@app.get("/tasks/{task_id}", response_model=schemas.TaskResponse, tags=["Tasks"])
def get_task(task_id: int, db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")
    return task_to_response(task)


@app.put("/tasks/{task_id}", response_model=schemas.TaskResponse, tags=["Tasks"])
def update_task(task_id: int, updates: schemas.TaskUpdate, db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")
    if updates.title is not None:
        task.title = updates.title
    if updates.description is not None:
        task.description = updates.description
    if updates.priority is not None:
        task.priority = updates.priority.value
    if updates.completed is not None:
        task.completed = updates.completed
    db.commit()
    db.refresh(task)
    return task_to_response(task)


@app.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Tasks"])
def delete_task(task_id: int, db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")
    db.delete(task)
    db.commit()


@app.patch("/tasks/{task_id}/complete", response_model=schemas.TaskResponse, tags=["Tasks"])
def complete_task(task_id: int, db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")
    task.completed = not task.completed
    db.commit()
    db.refresh(task)
    return task_to_response(task)


@app.get("/tasks/stats/summary", tags=["Stats"])
def get_stats(db: Session = Depends(get_db)):
    all_tasks = db.query(models.Task).all()
    total = len(all_tasks)
    completed = sum(1 for t in all_tasks if t.completed)
    by_priority = {}
    for level in PRIORITY_ORDER:
        by_priority[level] = sum(1 for t in all_tasks if t.priority == level)
    return {
        "total": total,
        "completed": completed,
        "pending": total - completed,
        "by_priority": by_priority,
    }
