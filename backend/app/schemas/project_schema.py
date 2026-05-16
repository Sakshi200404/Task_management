from app.extensions import ma
from app.models.project import Project
from .user_schema import UserSchema

class ProjectSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = Project
        load_instance = True
        include_fk = True

    id = ma.auto_field(dump_only=True)
    created_at = ma.auto_field(dump_only=True)
    members = ma.Nested(UserSchema, many=True, dump_only=True)

project_schema = ProjectSchema()
projects_schema = ProjectSchema(many=True)
