from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.project import Project
from app.models.task import Task
from app.models.user import User

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def dashboard_stats():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    if user.role == 'admin':
        total_projects = Project.query.count()
        total_tasks = Task.query.count()
        completed_tasks = Task.query.filter_by(status='completed').count()
        pending_tasks = Task.query.filter(Task.status.in_(['todo', 'in_progress'])).count()
        # simplified overdue logic
        return jsonify({
            "total_projects": total_projects,
            "total_tasks": total_tasks,
            "completed_tasks": completed_tasks,
            "pending_tasks": pending_tasks
        }), 200
    else:
        assigned_tasks = Task.query.filter_by(assignee_id=user.id).count()
        completed_tasks = Task.query.filter_by(assignee_id=user.id, status='completed').count()
        pending_tasks = Task.query.filter(Task.assignee_id == user.id, Task.status.in_(['todo', 'in_progress'])).count()
        return jsonify({
            "assigned_tasks": assigned_tasks,
            "completed_tasks": completed_tasks,
            "pending_tasks": pending_tasks
        }), 200
