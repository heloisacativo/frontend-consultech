from database import db
from datetime import datetime

class Certificate(db.Model):
    __tablename__ = 'certificates'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    course_id = db.Column(db.Integer, db.ForeignKey('courses.id', ondelete='CASCADE'), nullable=False)
    certificate_number = db.Column(db.String(100), unique=True, nullable=False)
    certificate_url = db.Column(db.String(500), nullable=True)
    issued_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self, include_relations=False):
        """Converte o modelo para dicionário"""
        data = {
            'id': self.id,
            'user_id': self.user_id,
            'course_id': self.course_id,
            'certificate_number': self.certificate_number,
            'certificate_url': self.certificate_url,
            'issued_at': self.issued_at.isoformat() if self.issued_at else None
        }
        
        if include_relations:
            if self.course:
                data['course_code'] = self.course.code
                data['course_title'] = self.course.title
            if self.user:
                data['user_name'] = self.user.name
        
        return data
