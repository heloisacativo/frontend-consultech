from flask import Blueprint, request, jsonify
from controllers import AnalyticsController

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/analytics/overview', methods=['GET'])
def get_analytics_overview():
    """Retorna overview geral da plataforma"""
    try:
        overview = AnalyticsController.get_overview()
        return jsonify(overview), 200
    except Exception as e:
        import traceback
        print(f"Erro ao buscar overview: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@analytics_bp.route('/analytics/courses', methods=['GET'])
def get_courses_analytics():
    """Retorna analytics detalhados dos cursos"""
    try:
        courses = AnalyticsController.get_courses_analytics()
        return jsonify(courses), 200
    except Exception as e:
        import traceback
        print(f"Erro ao buscar analytics de cursos: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@analytics_bp.route('/analytics/students', methods=['GET'])
def get_students_analytics():
    """Retorna analytics dos alunos"""
    try:
        students = AnalyticsController.get_students_analytics()
        return jsonify(students), 200
    except Exception as e:
        import traceback
        print(f"Erro ao buscar analytics de alunos: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@analytics_bp.route('/analytics/enrollments/timeline', methods=['GET'])
def get_enrollments_timeline():
    """Retorna timeline de matrículas"""
    try:
        timeline = AnalyticsController.get_enrollments_timeline()
        return jsonify(timeline), 200
    except Exception as e:
        import traceback
        print(f"Erro ao buscar timeline: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@analytics_bp.route('/analytics/course-completion', methods=['GET'])
def get_course_completion():
    """Retorna dados de conclusão por curso"""
    try:
        completion = AnalyticsController.get_course_completion()
        return jsonify(completion), 200
    except Exception as e:
        import traceback
        print(f"Erro ao buscar dados de conclusão: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@analytics_bp.route('/analytics/students/<int:student_id>', methods=['GET'])
def get_student_details(student_id):
    """Retorna detalhes de um aluno específico"""
    try:
        details = AnalyticsController.get_student_details(student_id)
        if not details:
            return jsonify({'error': 'Aluno não encontrado'}), 404
        return jsonify(details), 200
    except Exception as e:
        import traceback
        print(f"Erro ao buscar detalhes do aluno: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500
