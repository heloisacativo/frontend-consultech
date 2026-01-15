from database import db
from datetime import datetime

class VideoProgress(db.Model):
    __tablename__ = 'video_progress'
    
    id = db.Column(db.Integer, primary_key=True)
    enrollment_id = db.Column(db.Integer, db.ForeignKey('enrollments.id', ondelete='CASCADE'), nullable=False)
    video_id = db.Column(db.Integer, db.ForeignKey('videos.id', ondelete='CASCADE'), nullable=False)
    watched = db.Column(db.Boolean, default=False)
    watched_duration = db.Column(db.Integer, default=0)  # em segundos
    completed_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    __table_args__ = (db.UniqueConstraint('enrollment_id', 'video_id', name='unique_enrollment_video'),)
    
    def to_dict(self):
        """Converte o modelo para dicionário"""
        return {
            'id': self.id,
            'enrollment_id': self.enrollment_id,
            'video_id': self.video_id,
            'watched': self.watched,
            'watched_duration': self.watched_duration,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
