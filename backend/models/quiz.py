from database import db
from datetime import datetime
import json

class Quiz(db.Model):
    __tablename__ = 'quizzes'
    
    id = db.Column(db.Integer, primary_key=True)
    course_id = db.Column(db.Integer, db.ForeignKey('courses.id', ondelete='CASCADE'), nullable=False)
    question = db.Column(db.Text, nullable=False)
    options = db.Column(db.Text, nullable=False)  # JSON string
    correct_answer = db.Column(db.Integer, nullable=False)
    order_index = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relacionamentos
    quiz_attempts = db.relationship('QuizAttempt', backref='quiz', lazy=True, cascade='all, delete-orphan')
    
    def get_options(self):
        """Retorna as opções como lista"""
        try:
            return json.loads(self.options)
        except:
            return []
    
    def set_options(self, options_list):
        """Define as opções a partir de uma lista"""
        self.options = json.dumps(options_list)
    
    def to_dict(self):
        """Converte o modelo para dicionário"""
        return {
            'id': self.id,
            'course_id': self.course_id,
            'question': self.question,
            'options': self.get_options(),
            'correct_answer': self.correct_answer,
            'order_index': self.order_index,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
