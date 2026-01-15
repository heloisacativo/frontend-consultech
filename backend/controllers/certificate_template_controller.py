from models import CertificateTemplate
from database import db

class CertificateTemplateController:
    @staticmethod
    def get_all(active_only=True):
        """Lista todos os templates de certificado"""
        query = CertificateTemplate.query
        if active_only:
            query = query.filter_by(is_active=True)
        templates = query.all()
        return [template.to_dict() for template in templates]
    
    @staticmethod
    def get_by_id(template_id):
        """Busca um template por ID"""
        template = CertificateTemplate.query.get(template_id)
        if not template:
            return None
        return template.to_dict()
    
    @staticmethod
    def create(data):
        """Cria um novo template de certificado"""
        template = CertificateTemplate(
            name=data['name'],
            template_path=data['template_path'],
            description=data.get('description'),
            is_active=data.get('is_active', True)
        )
        db.session.add(template)
        db.session.commit()
        return template.to_dict()
    
    @staticmethod
    def update(template_id, data):
        """Atualiza um template"""
        template = CertificateTemplate.query.get(template_id)
        if not template:
            return None
        
        if 'name' in data:
            template.name = data['name']
        if 'template_path' in data:
            template.template_path = data['template_path']
        if 'description' in data:
            template.description = data['description']
        if 'is_active' in data:
            template.is_active = data['is_active']
        
        db.session.commit()
        return template.to_dict()
    
    @staticmethod
    def delete(template_id):
        """Deleta um template"""
        template = CertificateTemplate.query.get(template_id)
        if not template:
            return False
        
        db.session.delete(template)
        db.session.commit()
        return True
