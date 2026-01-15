from flask import Blueprint, request, jsonify
from controllers import EnrollmentController

enrollment_bp = Blueprint('enrollments', __name__)

@enrollment_bp.route('/enrollments', methods=['GET'])
def get_enrollments():
    """Lista todas as matrículas"""
    try:
        user_id = request.args.get('userId', type=int)
        course_id = request.args.get('courseId', type=int)
        
        # Se não houver filtros, retornar array vazio ao invés de todos os enrollments
        if not user_id and not course_id:
            return jsonify([]), 200
        
        enrollments = EnrollmentController.get_all(user_id=user_id, course_id=course_id)
        return jsonify(enrollments), 200
    except Exception as e:
        import traceback
        print(f"Erro ao listar matrículas: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@enrollment_bp.route('/enrollments', methods=['POST'])
def create_enrollment():
    """Cria uma nova matrícula"""
    try:
        data = request.get_json()
        enrollment = EnrollmentController.create(data['user_id'], data['course_id'])
        return jsonify({'id': enrollment['id']}), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@enrollment_bp.route('/enrollments/<int:enrollment_id>/progress', methods=['PUT'])
def update_progress(enrollment_id):
    """Atualiza o progresso de uma matrícula"""
    try:
        data = request.get_json()
        enrollment = EnrollmentController.update_progress(
            enrollment_id,
            progress=data.get('progress'),
            current_video_id=data.get('current_video_id'),
            status=data.get('status')
        )
        if not enrollment:
            return jsonify({'error': 'Matrícula não encontrada'}), 404
        return jsonify({'success': True}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@enrollment_bp.route('/video-progress', methods=['GET'])
def get_video_progress():
    """Busca o progresso dos vídeos"""
    try:
        enrollment_id = request.args.get('enrollment_id', type=int)
        if not enrollment_id:
            return jsonify([]), 200
        
        progress_list = EnrollmentController.get_video_progress(enrollment_id=enrollment_id)
        return jsonify(progress_list), 200
    except Exception as e:
        import traceback
        print(f"Erro ao buscar progresso de vídeos: {traceback.format_exc()}")
        # Retornar array vazio em caso de erro para não quebrar o frontend
        return jsonify([]), 200

@enrollment_bp.route('/video-progress', methods=['POST'])
def update_video_progress():
    """Atualiza o progresso de um vídeo"""
    try:
        data = request.get_json()
        progress = EnrollmentController.update_video_progress(
            data['enrollment_id'],
            data['video_id'],
            data.get('watched', False),
            data.get('watched_duration', 0)
        )
        return jsonify({'success': True}), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@enrollment_bp.route('/quiz-attempts', methods=['POST'])
def submit_quiz_answer():
    """Submete uma resposta de quiz"""
    try:
        data = request.get_json()
        result = EnrollmentController.submit_quiz_answer(
            data['enrollment_id'],
            data['quiz_id'],
            data['selected_answer']
        )
        return jsonify(result), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500
