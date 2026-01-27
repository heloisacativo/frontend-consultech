from models import User
from database import db

class AuthController:
    @staticmethod
    def login(email, password):
        """Autentica um usuário"""
        user = User.query.filter_by(email=email, password=password).first()
        if not user:
            return None
        return user.to_dict()
