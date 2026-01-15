from flask import Blueprint, request, jsonify
from controllers import AuthController

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/auth/login', methods=['POST'])
def login():
    """Faz login de um usuário"""
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({'error': 'Email e senha são obrigatórios'}), 400
        
        user = AuthController.login(email, password)
        if not user:
            return jsonify({'error': 'Credenciais inválidas'}), 401
        
        return jsonify(user), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
