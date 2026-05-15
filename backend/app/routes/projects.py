from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.project import Project
from app.models.user import User
from app.schemas.project_schema import project_schema, projects_schema
from app.utils.decorators import admin_required
from datetime import datetime

projects_bp = Blueprint('projects', __name__)

@projects_bp.route('', methods=['GET'])
@jwt_required()
def get_projects():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    if user.role == 'admin':
        projects = Project.query.all()
    else:
        projects = user.projects
        
    return jsonify(projects_schema.dump(projects)), 200

@projects_bp.route('/<int:project_id>', methods=['GET'])
@jwt_required()
def get_project(project_id):
    project = Project.query.get_or_404(project_id)
    
    # Check if user has access
    current_user_id = int(get_jwt_identity())
    user = User.query.get(current_user_id)
    if user.role != 'admin' and user not in project.members:
        return jsonify({"message": "Access denied"}), 403
        
    return jsonify(project_schema.dump(project)), 200

@projects_bp.route('', methods=['POST'])
@jwt_required()
@admin_required()
def create_project():
    data = request.get_json()
    
    deadline = None
    if 'deadline' in data and data['deadline']:
        deadline = datetime.fromisoformat(data['deadline'].replace('Z', '+00:00'))
        
    new_project = Project(
        name=data.get('name'),
        description=data.get('description'),
        status=data.get('status', 'active'),
        deadline=deadline
    )
    
    db.session.add(new_project)
    db.session.commit()
    
    return jsonify(project_schema.dump(new_project)), 201

@projects_bp.route('/<int:project_id>', methods=['PUT'])
@jwt_required()
@admin_required()
def update_project(project_id):
    project = Project.query.get_or_404(project_id)
    data = request.get_json()
    
    if 'name' in data:
        project.name = data['name']
    if 'description' in data:
        project.description = data['description']
    if 'status' in data:
        project.status = data['status']
    if 'deadline' in data and data['deadline']:
        project.deadline = datetime.fromisoformat(data['deadline'].replace('Z', '+00:00'))
        
    db.session.commit()
    return jsonify(project_schema.dump(project)), 200

@projects_bp.route('/<int:project_id>', methods=['DELETE'])
@jwt_required()
@admin_required()
def delete_project(project_id):
    project = Project.query.get_or_404(project_id)
    db.session.delete(project)
    db.session.commit()
    return jsonify({"message": "Project deleted successfully"}), 200

@projects_bp.route('/<int:project_id>/members', methods=['POST'])
@jwt_required()
@admin_required()
def add_member(project_id):
    project = Project.query.get_or_404(project_id)
    data = request.get_json()
    
    user = User.query.get(data.get('user_id'))
    if not user:
        return jsonify({"message": "User not found"}), 404
        
    if user not in project.members:
        project.members.append(user)
        db.session.commit()
        
    return jsonify(project_schema.dump(project)), 200

@projects_bp.route('/<int:project_id>/members/<int:user_id>', methods=['DELETE'])
@jwt_required()
@admin_required()
def remove_member(project_id, user_id):
    project = Project.query.get_or_404(project_id)
    user = User.query.get_or_404(user_id)
    
    if user in project.members:
        project.members.remove(user)
        db.session.commit()
        
    return jsonify(project_schema.dump(project)), 200
