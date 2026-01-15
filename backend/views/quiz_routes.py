from flask import Blueprint, request, jsonify
from controllers import QuizController

quiz_bp = Blueprint('quizzes', __name__)

@quiz_bp.route('/courses/<int:course_id>/quizzes', methods=['GET'])
def get_quizzes(course_id):
    """Lista todos os quizzes de um curso"""
    try:
        quizzes = QuizController.get_by_course(course_id)
        return jsonify(quizzes), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@quiz_bp.route('/courses/<int:course_id>/quizzes', methods=['POST'])
def create_quiz(course_id):
    """Cria um novo quiz"""
    try:
        data = request.get_json()
        quiz = QuizController.create(
            course_id=course_id,
            question=data['question'],
            options=data['options'],
            correct_answer=data['correct_answer'],
            order_index=data.get('order_index', 0)
        )
        return jsonify({'id': quiz['id']}), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@quiz_bp.route('/quizzes/<int:quiz_id>', methods=['DELETE'])
def delete_quiz(quiz_id):
    """Deleta um quiz"""
    try:
        success = QuizController.delete(quiz_id)
        if not success:
            return jsonify({'error': 'Quiz não encontrado'}), 404
        return jsonify({'success': True}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
