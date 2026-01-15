from flask import Blueprint, request, jsonify
from controllers import CourseController
from config import Config
from werkzeug.utils import secure_filename
import os
import uuid

course_bp = Blueprint('courses', __name__)

@course_bp.route('/courses', methods=['GET'])
def get_courses():
    """Lista todos os cursos"""
    try:
        courses = CourseController.get_all()
        return jsonify(courses), 200
    except Exception as e:
        import traceback
        print(f"Erro ao listar cursos: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@course_bp.route('/courses/<int:course_id>', methods=['GET'])
def get_course(course_id):
    """Busca um curso por ID"""
    try:
        course = CourseController.get_by_id(course_id)
        if not course:
            return jsonify({'error': 'Curso não encontrado'}), 404
        return jsonify(course), 200
    except Exception as e:
        import traceback
        print(f"Erro ao buscar curso {course_id}: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@course_bp.route('/courses/upload-image', methods=['POST'])
def upload_course_image():
    """Faz upload de uma imagem para o curso"""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'Arquivo de imagem é obrigatório'}), 422
        
        file = request.files['image']
        if not file.filename:
            return jsonify({'error': 'Arquivo de imagem é obrigatório'}), 422
        
        # Verificar extensão
        filename = secure_filename(file.filename)
        ext = os.path.splitext(filename)[1].lower()
        if ext not in Config.ALLOWED_IMAGE_EXTENSIONS:
            return jsonify({'error': f'Extensão não permitida. Use: {", ".join(Config.ALLOWED_IMAGE_EXTENSIONS)}'}), 422
        
        # Gerar nome único
        unique_filename = f"{uuid.uuid4().hex}{ext}"
        filepath = Config.COURSE_IMAGES_DIR / unique_filename
        file.save(str(filepath))
        
        # Retornar URL relativa
        image_url = f"/course-images/{unique_filename}"
        return jsonify({'image_url': image_url}), 200
    except Exception as e:
        import traceback
        print(f"Erro ao fazer upload de imagem: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@course_bp.route('/courses', methods=['POST'])
def create_course():
    """Cria um novo curso"""
    try:
        data = request.get_json()
        course = CourseController.create(data)
        return jsonify(course), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@course_bp.route('/courses/<int:course_id>', methods=['PUT'])
def update_course(course_id):
    """Atualiza um curso"""
    try:
        data = request.get_json()
        course = CourseController.update(course_id, data)
        if not course:
            return jsonify({'error': 'Curso não encontrado'}), 404
        return jsonify({'success': True}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@course_bp.route('/courses/<int:course_id>', methods=['DELETE'])
def delete_course(course_id):
    """Deleta um curso"""
    try:
        success = CourseController.delete(course_id)
        if not success:
            return jsonify({'error': 'Curso não encontrado'}), 404
        return jsonify({'success': True}), 200
    except Exception as e:
        import traceback
        print(f"Erro ao deletar curso {course_id}: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500
