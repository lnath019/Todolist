# app/main.py  (or just main.py if running directly)

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

from app import models, schemas
from app.database import SessionLocal, engine, Base
from app.logger import logger

# Create database tables if they don't exist
Base.metadata.create_all(bind=engine)

app = FastAPI(title="ToDo List API")

# === ADD CORS MIDDLEWARE HERE ===
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React dev server
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# You can also use this for broader access during development:
# allow_origins=["*"]  # Only for local development! Change to specific origins in production


# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ----------------------
# API Endpoints
# ----------------------

@app.post("/todos", response_model=schemas.Todo)
def create_todo(todo: schemas.TodoCreate, db: Session = Depends(get_db)):
    db_todo = models.Todo(title=todo.title, completed=todo.completed)
    db.add(db_todo)
    db.commit()
    db.refresh(db_todo)
    logger.info(f"Created todo: {db_todo.id} | {db_todo.title}")
    return db_todo


@app.get("/todos", response_model=List[schemas.Todo])
def get_todos(db: Session = Depends(get_db)):
    todos = db.query(models.Todo).all()
    logger.info(f"Fetched all todos | Count: {len(todos)}")
    return todos


@app.get("/todos/{todo_id}", response_model=schemas.Todo)
def get_todo(todo_id: int, db: Session = Depends(get_db)):
    todo = db.query(models.Todo).filter(models.Todo.id == todo_id).first()
    if not todo:
        logger.warning(f"Todo not found: ID {todo_id}")
        raise HTTPException(status_code=404, detail="Todo not found")
    logger.info(f"Fetched todo: {todo.id} | {todo.title}")
    return todo


@app.put("/todos/{todo_id}", response_model=schemas.Todo)
def update_todo(todo_id: int, updated: schemas.TodoCreate, db: Session = Depends(get_db)):
    todo = db.query(models.Todo).filter(models.Todo.id == todo_id).first()
    if not todo:
        logger.warning(f"Attempted update failed, todo not found: ID {todo_id}")
        raise HTTPException(status_code=404, detail="Todo not found")
    todo.title = updated.title
    todo.completed = updated.completed
    db.commit()
    db.refresh(todo)
    logger.info(f"Updated todo: {todo.id} | {todo.title}")
    return todo


@app.delete("/todos/{todo_id}")
def delete_todo(todo_id: int, db: Session = Depends(get_db)):
    todo = db.query(models.Todo).filter(models.Todo.id == todo_id).first()
    if not todo:
        logger.warning(f"Attempted delete failed, todo not found: ID {todo_id}")
        raise HTTPException(status_code=404, detail="Todo not found")
    db.delete(todo)
    db.commit()
    logger.info(f"Deleted todo: {todo.id} | {todo.title}")
    return {"message": "Todo deleted"}