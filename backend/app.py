from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from database import init_db
from views import register_blueprints
from pathlib import Path

def create_app():
    """Factory function para criar a aplicação Flask"""
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # CORS
    CORS(app, origins=Config.CORS_ORIGINS, supports_credentials=True)
    
    # Inicializar banco de dados
    init_db(app)
    
    # Registrar blueprints (rotas)
    register_blueprints(app)
    
    # Endpoint de teste
    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({'status': 'ok', 'message': 'API está funcionando'}), 200
    
    # Handler de erros
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Endpoint não encontrado'}), 404
    
    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({'error': 'Erro interno do servidor'}), 500
    
    # Servir arquivos estáticos
    @app.route('/videos/<path:filename>')
    def serve_video(filename):
        from flask import send_from_directory
        return send_from_directory(str(Config.VIDEOS_DIR), filename)
    
    @app.route('/certificates/<path:filename>')
    def serve_certificate(filename):
        from flask import send_from_directory
        return send_from_directory(str(Config.CERTIFICATES_DIR), filename)
    
    @app.route('/course-images/<path:filename>')
    def serve_course_image(filename):
        from flask import send_from_directory
        return send_from_directory(str(Config.COURSE_IMAGES_DIR), filename)
    
    return app

if __name__ == '__main__':
    import os
    app = create_app()
    host = os.getenv('API_HOST', '0.0.0.0')
    port = int(os.getenv('API_PORT', '3001'))
    app.run(host=host, port=port, debug=True)
