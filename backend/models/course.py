from database import db
from datetime import datetime
from sqlalchemy import inspect

class Course(db.Model):
    __tablename__ = 'courses'
    
    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(100), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=True)
    author = db.Column(db.String(255), nullable=False)
    status = db.Column(db.String(50), default='draft', nullable=False)
    image_url = db.Column(db.String(500), nullable=True)  # Imagem padrão do curso
    # Foreign key opcional - pode não existir se a tabela certificate_templates não foi criada ainda
    # Usar Integer simples sem foreign key constraint para evitar erros se a tabela não existir
    certificate_template_id = db.Column(db.Integer, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relacionamentos
    videos = db.relationship('Video', backref='course', lazy=True, cascade='all, delete-orphan', order_by='Video.order_index')
    quizzes = db.relationship('Quiz', backref='course', lazy=True, cascade='all, delete-orphan', order_by='Quiz.order_index')
    enrollments = db.relationship('Enrollment', backref='course', lazy=True, cascade='all, delete-orphan')
    certificates = db.relationship('Certificate', backref='course', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self, include_counts=False):
        """Converte o modelo para dicionário"""
        data = {
            'id': self.id,
            'code': self.code,
            'title': self.title,
            'description': self.description,
            'author': self.author,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
        
        # Adicionar campos opcionais (podem não existir no banco ainda)
        try:
            data['image_url'] = getattr(self, 'image_url', None)
        except Exception:
            data['image_url'] = None
        
        try:
            data['certificate_template_id'] = getattr(self, 'certificate_template_id', None)
        except Exception:
            data['certificate_template_id'] = None
        
        # Tentar buscar o template manualmente se certificate_template_id existir
        # Fazer isso de forma segura para evitar erros se a tabela não existir
        try:
            if hasattr(self, 'certificate_template_id') and self.certificate_template_id:
                try:
                    # Verificar se a tabela existe antes de tentar buscar
                    inspector = inspect(db.engine)
                    if inspector.has_table('certificate_templates'):
                        from models import CertificateTemplate
                        template = CertificateTemplate.query.get(self.certificate_template_id)
                        if template:
                            data['certificate_template_name'] = template.name
                except (ImportError, Exception):
                    # Se a tabela certificate_templates não existir ainda ou houver erro, ignora
                    pass
        except Exception:
            pass
        
        if include_counts:
            try:
                data['video_count'] = len(self.videos) if self.videos else 0
            except Exception:
                data['video_count'] = 0
            
            try:
                data['student_count'] = len(self.enrollments) if self.enrollments else 0
            except Exception:
                data['student_count'] = 0
        
        return data
