from flask import Blueprint, request, jsonify
from controllers import VideoController
from config import Config

video_bp = Blueprint('videos', __name__)

@video_bp.route('/courses/<int:course_id>/videos', methods=['GET'])
def get_videos(course_id):
    """Lista todos os vídeos de um curso"""
    try:
        videos = VideoController.get_by_course(course_id)
        return jsonify(videos), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@video_bp.route('/courses/<int:course_id>/videos', methods=['POST'])
def upload_video(course_id):
    """Faz upload de um vídeo"""
    try:
        # Aceitar tanto 'file' quanto 'video' para compatibilidade
        file = None
        if 'file' in request.files:
            file = request.files['file']
        elif 'video' in request.files:
            file = request.files['video']
        
        if not file:
            return jsonify({'error': 'Arquivo de vídeo é obrigatório'}), 422
        
        title = request.form.get('title', '').strip()
        description = request.form.get('description', '').strip() or None
        order_index = request.form.get('order_index', '0')
        
        if not title:
            return jsonify({'error': 'Título do vídeo é obrigatório'}), 422
        
        if not file.filename:
            return jsonify({'error': 'Arquivo de vídeo é obrigatório'}), 422
        
        try:
            order_index_int = int(order_index) if order_index else 0
        except (ValueError, TypeError):
            order_index_int = 0
        
        video = VideoController.upload_file(file, course_id, title, description, order_index_int)
        return jsonify(video), 201
    except ValueError as e:
        import traceback
        print(f"Erro de validação ao fazer upload: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 422
    except Exception as e:
        import traceback
        print(f"Erro ao fazer upload de vídeo: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@video_bp.route('/videos/<int:video_id>', methods=['DELETE'])
def delete_video(video_id):
    """Deleta um vídeo"""
    try:
        success = VideoController.delete(video_id)
        if not success:
            return jsonify({'error': 'Vídeo não encontrado'}), 404
        return jsonify({'success': True}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
