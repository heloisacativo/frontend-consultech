from database import db
from datetime import datetime

class CertificateTemplate(db.Model):
    __tablename__ = 'certificate_templates'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)  # Ex: "NR 12", "NR 10", etc.
    template_path = db.Column(db.String(500), nullable=False)  # Caminho do arquivo PDF
    description = db.Column(db.Text, nullable=True)
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relacionamento com cursos - comentado para evitar problemas se a tabela courses não tiver a coluna
    # courses = db.relationship('Course', backref='certificate_template', lazy=True)
    
    def to_dict(self):
        """Converte o modelo para dicionário"""
        return {
            'id': self.id,
            'name': self.name,
            'template_path': self.template_path,
            'description': self.description,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
