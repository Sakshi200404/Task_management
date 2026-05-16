from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.user import User
from app.schemas.user_schema import users_schema
from app.utils.decorators import admin_required

users_bp = Blueprint('users', __name__)

@users_bp.route('', methods=['GET'])
@jwt_required()
def get_users():
    # Only admins can see all users, members can see members of their projects.
    # For simplicity, returning all users for now so members can assign tasks if needed.
    users = User.query.all()
    return jsonify(users_schema.dump(users)), 200

@users_bp.route('/<int:user_id>/role', methods=['PUT'])
@jwt_required()
@admin_required()
def update_role(user_id):
    user = User.query.get_or_404(user_id)
    data = request.get_json()
    
    if 'role' in data and data['role'] in ['admin', 'member']:
        user.role = data['role']
        db.session.commit()
        return jsonify({"message": "Role updated successfully"}), 200
        
    return jsonify({"message": "Invalid role"}), 400
