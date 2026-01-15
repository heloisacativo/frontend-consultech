from models import Quiz, Course
from database import db

class QuizController:
    @staticmethod
    def get_by_course(course_id):
        """Lista todos os quizzes de um curso"""
        quizzes = Quiz.query.filter_by(course_id=course_id).order_by(Quiz.order_index).all()
        return [quiz.to_dict() for quiz in quizzes]
    
    @staticmethod
    def get_by_id(quiz_id):
        """Busca um quiz por ID"""
        quiz = Quiz.query.get(quiz_id)
        if not quiz:
            return None
        return quiz.to_dict()
    
    @staticmethod
    def create(course_id, question, options, correct_answer, order_index):
        """Cria um novo quiz"""
        # Verificar se o curso existe
        course = Course.query.get(course_id)
        if not course:
            raise ValueError("Curso não encontrado")
        
        quiz = Quiz(
            course_id=course_id,
            question=question,
            correct_answer=correct_answer,
            order_index=order_index
        )
        quiz.set_options(options)
        
        db.session.add(quiz)
        db.session.commit()
        return quiz.to_dict()
    
    @staticmethod
    def delete(quiz_id):
        """Deleta um quiz"""
        quiz = Quiz.query.get(quiz_id)
        if not quiz:
            return False
        db.session.delete(quiz)
        db.session.commit()
        return True
