from models import Enrollment, User, Course, VideoProgress, QuizAttempt, Quiz
from database import db
from datetime import datetime
from flask_jwt_extended import get_jwt_identity

class EnrollmentController:
    @staticmethod
    def get_all(user_id=None, course_id=None):
        """Lista todas as matrículas com filtros opcionais"""
        query = Enrollment.query
        
        if user_id:
            query = query.filter_by(user_id=user_id)
        if course_id:
            query = query.filter_by(course_id=course_id)
        
        enrollments = query.all()
        return [enrollment.to_dict() for enrollment in enrollments]
    
    @staticmethod
    def get_by_id(enrollment_id):
        """Busca uma matrícula por ID"""
        enrollment = Enrollment.query.get(enrollment_id)
        if not enrollment:
            return None
        return enrollment.to_dict()
    
    @staticmethod
    def create(user_id, course_id):
        """Cria uma nova matrícula"""
        # Verificar se usuário e curso existem
        user = User.query.get(user_id)
        if not user:
            raise ValueError("Usuário não encontrado")
        
        course = Course.query.get(course_id)
        if not course:
            raise ValueError("Curso não encontrado")
        
        # Verificar se já existe matrícula
        existing = Enrollment.query.filter_by(user_id=user_id, course_id=course_id).first()
        if existing:
            raise ValueError("Usuário já está inscrito neste curso")
        
        enrollment = Enrollment(
            user_id=user_id,
            course_id=course_id,
            status='not_started' 
        )
        
        db.session.add(enrollment)
        db.session.commit()
        return enrollment.to_dict()
    
    @staticmethod
    def update_progress(enrollment_id, progress=None, current_video_id=None, status=None):
        """Atualiza o progresso de uma matrícula"""
        enrollment = Enrollment.query.get(enrollment_id)
        if not enrollment:
            return None
        
        if progress is not None:
            enrollment.progress = progress
        if current_video_id is not None:
            enrollment.current_video_id = current_video_id
        if status is not None:
            # Converter 'in-progress' para 'in_progress' para armazenar no banco
            db_status = status.replace('-', '_') if '-' in status else status
            enrollment.status = db_status
            if db_status == 'completed':
                enrollment.completed_at = datetime.utcnow()
        
        db.session.commit()
        return enrollment.to_dict()
    
    @staticmethod
    def update_video_progress(enrollment_id, video_id, watched, watched_duration):
        """Atualiza o progresso de um vídeo"""
        enrollment = Enrollment.query.get(enrollment_id)
        if not enrollment:
            raise ValueError("Matrícula não encontrada")
        
        # Buscar ou criar progresso do vídeo
        video_progress = VideoProgress.query.filter_by(
            enrollment_id=enrollment_id,
            video_id=video_id
        ).first()
        
        if not video_progress:
            video_progress = VideoProgress(
                enrollment_id=enrollment_id,
                video_id=video_id,
                watched=watched,
                watched_duration=watched_duration
            )
            db.session.add(video_progress)
        else:
            video_progress.watched = watched
            video_progress.watched_duration = watched_duration
        
        if watched:
            video_progress.completed_at = datetime.utcnow()
        
        db.session.commit()
        return video_progress.to_dict()
    
    @staticmethod
    def get_video_progress(enrollment_id=None):
        """Busca o progresso dos vídeos"""
        query = VideoProgress.query
        if enrollment_id:
            query = query.filter_by(enrollment_id=enrollment_id)
        
        progress_list = query.all()
        return [progress.to_dict() for progress in progress_list]
    
    @staticmethod
    def submit_quiz_answer(enrollment_id, quiz_id, selected_answer):
        """Submete uma resposta de quiz"""
        quiz = Quiz.query.get(quiz_id)
        if not quiz:
            raise ValueError("Quiz não encontrado")
        
        is_correct = quiz.correct_answer == selected_answer
        
        attempt = QuizAttempt(
            enrollment_id=enrollment_id,
            quiz_id=quiz_id,
            selected_answer=selected_answer,
            is_correct=is_correct
        )
        
        db.session.add(attempt)
        db.session.commit()
        
        return {'is_correct': is_correct}
    
    @staticmethod
    def get_my_courses(user_id=None):
        """Retorna os cursos do usuário informado com status e progresso"""
        if not user_id:
            return []
        enrollments = Enrollment.query.filter_by(user_id=user_id).all()
        result = []
        for enrollment in enrollments:
            course = Course.query.get(enrollment.course_id)
            if course:
                course_dict = course.to_dict()
                course_dict['enrollment_status'] = enrollment.status
                course_dict['progress'] = enrollment.progress
                course_dict['enrollment_id'] = enrollment.id
                result.append(course_dict)
        return result
    
    @staticmethod
    def delete(enrollment_id):
        """Remove uma matrícula (curso atribuído)"""
        enrollment = Enrollment.query.get(enrollment_id)
        if not enrollment:
            raise ValueError("Matrícula não encontrada")
        db.session.delete(enrollment)
        db.session.commit()
        return {"message": "Matrícula removida com sucesso"}
