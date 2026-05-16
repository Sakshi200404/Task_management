from app.extensions import ma
from app.models.task import Task, TaskComment
from .user_schema import UserSchema
from marshmallow import fields, validate

class TaskCommentSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = TaskComment
        load_instance = True
        include_fk = True

    id = ma.auto_field(dump_only=True)
    created_at = ma.auto_field(dump_only=True)
    author = ma.Nested(UserSchema(only=('id', 'full_name', 'email')), dump_only=True)

class TaskSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = Task
        load_instance = True
        include_fk = True

    id = ma.auto_field(dump_only=True)
    created_at = ma.auto_field(dump_only=True)
    status = ma.auto_field(validate=[validate.OneOf(['todo', 'in_progress', 'review', 'completed'])])
    priority = ma.auto_field(validate=[validate.OneOf(['low', 'medium', 'high', 'critical'])])
    
    assignee = ma.Nested(UserSchema(only=('id', 'full_name', 'email', 'role')), dump_only=True)
    comments = ma.Nested(TaskCommentSchema, many=True, dump_only=True)

task_schema = TaskSchema()
tasks_schema = TaskSchema(many=True)
