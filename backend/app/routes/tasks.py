from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.task import Task
from app.models.project import Project
from app.models.user import User
from app.schemas.task_schema import task_schema, tasks_schema
from app.utils.decorators import admin_required
from datetime import datetime

tasks_bp = Blueprint('tasks', __name__)

@tasks_bp.route('', methods=['GET'])
@jwt_required()
def get_tasks():
    project_id = request.args.get('project_id')
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    query = Task.query
    if project_id:
        query = query.filter_by(project_id=project_id)
        
    if user.role != 'admin':
        # Members can only see tasks assigned to them or tasks in projects they belong to
        # Assuming member can see all tasks in their projects:
        project_ids = [p.id for p in user.projects]
        query = query.filter(Task.project_id.in_(project_ids))
        
    tasks = query.all()
    return jsonify(tasks_schema.dump(tasks)), 200

@tasks_bp.route('', methods=['POST'])
@jwt_required()
@admin_required()
def create_task():
    data = request.get_json()
    
    due_date = None
    if 'due_date' in data and data['due_date']:
        due_date = datetime.fromisoformat(data['due_date'].replace('Z', '+00:00'))
        
    new_task = Task(
        title=data.get('title'),
        description=data.get('description'),
        status=data.get('status', 'todo'),
        priority=data.get('priority', 'medium'),
        due_date=due_date,
        project_id=data.get('project_id'),
        assignee_id=data.get('assignee_id')
    )
    
    db.session.add(new_task)
    db.session.commit()
    
    return jsonify(task_schema.dump(new_task)), 201

@tasks_bp.route('/<int:task_id>', methods=['PUT'])
@jwt_required()
def update_task(task_id):
    task = Task.query.get_or_404(task_id)
    current_user_id = int(get_jwt_identity())
    user = User.query.get(current_user_id)
    
    # Check access
    if user.role != 'admin' and task.assignee_id != current_user_id:
        # Check if user is in project
        if user not in task.project.members:
            return jsonify({"message": "Access denied"}), 403
    
    data = request.get_json()
    
    # Members can only update status
    if user.role != 'admin':
        if 'status' in data:
            task.status = data['status']
    else:
        if 'title' in data:
            task.title = data['title']
        if 'description' in data:
            task.description = data['description']
        if 'status' in data:
            task.status = data['status']
        if 'priority' in data:
            task.priority = data['priority']
        if 'assignee_id' in data:
            task.assignee_id = data['assignee_id']
        if 'due_date' in data and data['due_date']:
            task.due_date = datetime.fromisoformat(data['due_date'].replace('Z', '+00:00'))
            
    db.session.commit()
    return jsonify(task_schema.dump(task)), 200

@tasks_bp.route('/<int:task_id>', methods=['DELETE'])
@jwt_required()
@admin_required()
def delete_task(task_id):
    task = Task.query.get_or_404(task_id)
    db.session.delete(task)
    db.session.commit()
    return jsonify({"message": "Task deleted successfully"}), 200
