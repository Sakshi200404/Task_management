from app.extensions import ma
from app.models.user import User
from marshmallow import fields, validate

class UserSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = User
        exclude = ('password_hash',)
        load_instance = True

    id = ma.auto_field(dump_only=True)
    email = ma.auto_field(validate=[validate.Email()])
    full_name = ma.auto_field(validate=[validate.Length(min=2, max=100)])
    role = ma.auto_field(validate=[validate.OneOf(['admin', 'member'])])
    created_at = ma.auto_field(dump_only=True)

user_schema = UserSchema()
users_schema = UserSchema(many=True)
