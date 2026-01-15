from models import Certificate, User, Course, Enrollment, CertificateTemplate
from database import db
from datetime import datetime
import uuid
from utils.certificate_generator import generate_certificate_pdf

class CertificateController:
    @staticmethod
    def get_all(user_id=None):
        """Lista todos os certificados com filtro opcional"""
        query = Certificate.query
        if user_id:
            query = query.filter_by(user_id=user_id)
        
        certificates = query.all()
        return [cert.to_dict(include_relations=True) for cert in certificates]
    
    @staticmethod
    def get_by_id(certificate_id):
        """Busca um certificado por ID"""
        certificate = Certificate.query.get(certificate_id)
        if not certificate:
            return None
        return certificate.to_dict(include_relations=True)
    
    @staticmethod
    def generate(user_id, course_id):
        """Gera um novo certificado"""
        # Verificar se usuário e curso existem
        user = User.query.get(user_id)
        if not user:
            raise ValueError("Usuário não encontrado")
        
        course = Course.query.get(course_id)
        if not course:
            raise ValueError("Curso não encontrado")
        
        # Verificar se já existe certificado
        existing = Certificate.query.filter_by(user_id=user_id, course_id=course_id).first()
        if existing:
            # Se já existe mas não tem URL, gerar o PDF
            if not existing.certificate_url:
                try:
                    # Obter template do curso
                    template_path = None
                    if course.certificate_template_id:
                        template = CertificateTemplate.query.get(course.certificate_template_id)
                        if template:
                            template_path = template.template_path
                    
                    issued_date = existing.issued_at.strftime('%d/%m/%Y') if existing.issued_at else datetime.utcnow().strftime('%d/%m/%Y')
                    certificate_url = generate_certificate_pdf(
                        existing.certificate_number,
                        user.name,
                        course.code,
                        course.title,
                        issued_date,
                        template_path=template_path
                    )
                    existing.certificate_url = certificate_url
                    db.session.commit()
                except Exception as e:
                    print(f"Erro ao gerar PDF do certificado existente: {e}")
            
            return {
                'id': existing.id,
                'certificate_number': existing.certificate_number
            }
        
        # Gerar número do certificado
        certificate_number = f"CERT-{int(datetime.utcnow().timestamp())}-{uuid.uuid4().hex[:9].upper()}"
        
        # Obter template do curso
        template_path = None
        if course.certificate_template_id:
            template = CertificateTemplate.query.get(course.certificate_template_id)
            if template:
                template_path = template.template_path
        
        # Gerar PDF do certificado (formato: "DD/MM/YYYY")
        now = datetime.utcnow()
        issued_date = now.strftime('%d/%m/%Y')
        try:
            certificate_url = generate_certificate_pdf(
                certificate_number,
                user.name,
                course.code,
                course.title,
                issued_date,
                template_path=template_path
            )
        except Exception as e:
            print(f"Erro ao gerar PDF do certificado: {e}")
            certificate_url = None
        
        certificate = Certificate(
            user_id=user_id,
            course_id=course_id,
            certificate_number=certificate_number,
            certificate_url=certificate_url
        )
        
        db.session.add(certificate)
        
        # Atualizar enrollment como completo
        enrollment = Enrollment.query.filter_by(user_id=user_id, course_id=course_id).first()
        if enrollment:
            enrollment.status = 'completed'
            enrollment.completed_at = datetime.utcnow()
        
        db.session.commit()
        
        return {
            'id': certificate.id,
            'certificate_number': certificate_number
        }
    
    @staticmethod
    def generate_pdf_for_existing(certificate_id):
        """Gera o PDF para um certificado existente que não tem URL"""
        certificate = Certificate.query.get(certificate_id)
        if not certificate:
            return None
        
        # Se já tem URL, retornar sucesso
        if certificate.certificate_url:
            return {'success': True, 'certificate_url': certificate.certificate_url}
        
        # Buscar dados do usuário e curso
        user = User.query.get(certificate.user_id)
        course = Course.query.get(certificate.course_id)
        
        if not user or not course:
            raise ValueError("Usuário ou curso não encontrado")
        
        # Obter template do curso
        template_path = None
        if course.certificate_template_id:
            template = CertificateTemplate.query.get(course.certificate_template_id)
            if template:
                template_path = template.template_path
        
        # Gerar PDF (formato: "DD/MM/YYYY")
        if certificate.issued_at:
            issued_date = certificate.issued_at.strftime('%d/%m/%Y')
        else:
            now = datetime.utcnow()
            issued_date = now.strftime('%d/%m/%Y')
        try:
            certificate_url = generate_certificate_pdf(
                certificate.certificate_number,
                user.name,
                course.code,
                course.title,
                issued_date,
                template_path=template_path
            )
            certificate.certificate_url = certificate_url
            db.session.commit()
            return {'success': True, 'certificate_url': certificate_url}
        except Exception as e:
            db.session.rollback()
            raise e
