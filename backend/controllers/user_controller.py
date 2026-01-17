from models import User
from database import db

class UserController:
    @staticmethod
    def get_all():
        """Lista todos os usuários"""
        users = User.query.all()
        return [user.to_dict() for user in users]
    
    @staticmethod
    def get_by_id(user_id):
        """Busca um usuário por ID"""
        user = User.query.get(user_id)
        if not user:
            return None
        return user.to_dict()
    
    @staticmethod
    def create(data):
        """Cria um novo usuário"""
        # Validar campos obrigatórios
        if not data.get('name') or not data.get('email') or not data.get('password'):
            raise ValueError("Nome, email e senha são obrigatórios")
        
        # Verificar se email já existe
        existing_user = User.query.filter_by(email=data['email']).first()
        if existing_user:
            raise ValueError("Email já cadastrado")
        
        user = User(
            name=data['name'],
            email=data['email'],
            password=data['password'],
            cpf=data.get('cpf'),
            role=data.get('role', 'student'),
            company=data.get('company'),
            phone=data.get('phone'),
            position=data.get('position')
        )
        
        db.session.add(user)
        db.session.commit()
        return user.to_dict()
    
    @staticmethod
    def update(user_id, data):
        """Atualiza um usuário"""
        user = User.query.get(user_id)
        if not user:
            return None
        
        if 'name' in data:
            user.name = data['name']
        if 'email' in data:
            # Verificar se email já existe em outro usuário
            existing_user = User.query.filter_by(email=data['email']).first()
            if existing_user and existing_user.id != user_id:
                raise ValueError("Email já cadastrado")
            user.email = data['email']
        if 'password' in data and data['password']:
            user.password = data['password']
        if 'cpf' in data:
            user.cpf = data['cpf']
        if 'company' in data:
            user.company = data['company']
        if 'phone' in data:
            user.phone = data['phone']
        if 'position' in data:
            user.position = data['position']
        
        db.session.commit()
        return user.to_dict()
    
    @staticmethod
    def delete(user_id):
        """Deleta um usuário"""
        user = User.query.get(user_id)
        if not user:
            return False
        db.session.delete(user)
        db.session.commit()
        return True
