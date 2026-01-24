from models import Certificate, User, Course, Enrollment, CertificateTemplate
from database import db
from datetime import datetime
import uuid
from utils.certificate_generator import generate_certificate_pdf as gen_pdf_default
from utils.certificate_generator06 import generate_certificate_pdf as gen_pdf_06
from utils.certificate_generator_33 import generate_certificate_pdf as gen_pdf_33
from utils.certificado_generator18 import generate_certificate_pdf as gen_pdf_18
from config import Config
from sqlalchemy.orm import joinedload

class CertificateController:
    

    @staticmethod
    def get_all(user_id=None):
        """Lista todos os certificados com filtro opcional"""
        query = Certificate.query.options(
            joinedload(Certificate.course),
            joinedload(Certificate.user)
        )
        
        if user_id:
            query = query.filter_by(user_id=user_id)
        
        query = query.order_by(Certificate.issued_at.desc())
        certificates = query.all()
        
        print(f"[CERTIFICATE GET_ALL DEBUG] user_id={user_id}, encontrados {len(certificates)} certificados")
        
        return [cert.to_dict(include_relations=True) for cert in certificates]
    
    @staticmethod
    def get_by_id(certificate_id):
        """Busca um certificado por ID"""
        certificate = Certificate.query.get(certificate_id)
        if not certificate:
            return None
        return certificate.to_dict(include_relations=True)
    
    @staticmethod
    def generate(user_id, course_id, issuer_location=None, issuer_name=None, issuer_cpf=None, user_location=None):
        """Gera um novo certificado"""
        user = User.query.get(user_id)
        if not user:
            raise ValueError("Usuário não encontrado")
        
        course = Course.query.get(course_id)
        if not course:
            raise ValueError("Curso não encontrado")
        
        # Verificar se já existe certificado
        existing = Certificate.query.filter_by(user_id=user_id, course_id=course_id).first()
        if existing:
            if not existing.certificate_url:
                try:
                    # Lógica de Template
                    template_path = None
                    if course.certificate_template_id:
                        template = CertificateTemplate.query.get(course.certificate_template_id)
                        if template:
                            template_path = template.template_path
                    
                    issued_date = existing.issued_at.strftime('%d/%m/%Y') if existing.issued_at else datetime.utcnow().strftime('%d/%m/%Y')
                    existing_user_cpf = getattr(user, 'cpf', None) or ""
                    
                    # Chamada Interna para o Gerador com Layout Calibrado
                    certificate_url = CertificateController._generate_pdf_internal(
                        existing.certificate_number,
                        user.name,
                        issued_date,
                        course.code,
                        course.title,
                        template_path=template_path,
                        location=getattr(existing, 'user_location', None) or user_location,
                        user_cpf=existing_user_cpf
                    )
                    existing.certificate_url = certificate_url
                    db.session.commit()
                except Exception as e:
                    print(f"Erro ao gerar PDF do certificado existente: {e}")
            
            return {'id': existing.id, 'certificate_number': existing.certificate_number}
        
        # Novo Certificado
        certificate_number = f"CERT-{int(datetime.utcnow().timestamp())}-{uuid.uuid4().hex[:9].upper()}"
        
        template_path = None
        if course.certificate_template_id:
            template = CertificateTemplate.query.get(course.certificate_template_id)
            if template:
                template_path = template.template_path
        
        now = datetime.utcnow()
        issued_date = now.strftime('%d/%m/%Y')
        user_cpf = getattr(user, 'cpf', None) or ""
        
        try:
            # Chamada Interna para o Gerador com Layout Calibrado
            certificate_url = CertificateController._generate_pdf_internal(
                certificate_number,
                user.name,
                issued_date,
                course.code,
                course.title,
                template_path=template_path,
                location=user_location,
                user_cpf=user_cpf
            )
        except Exception as e:
            print(f"Erro ao gerar PDF do certificado: {e}")
            certificate_url = None
        
        certificate = Certificate(
            user_id=user_id,
            course_id=course_id,
            certificate_number=certificate_number,
            certificate_url=certificate_url,
            issuer_location=issuer_location,
            user_location=user_location
        )
        
        db.session.add(certificate)
        
        enrollment = Enrollment.query.filter_by(user_id=user_id, course_id=course_id).first()
        if enrollment:
            enrollment.status = 'completed'
            enrollment.completed_at = datetime.utcnow()
        
        db.session.commit()
        
        return {'id': certificate.id, 'certificate_number': certificate_number}
    
    @staticmethod
    def generate_pdf_for_existing(certificate_id):
        """Gera o PDF para um certificado existente que não tem URL"""
        certificate = Certificate.query.get(certificate_id)
        if not certificate:
            return None
        
        if certificate.certificate_url:
            return {'success': True, 'certificate_url': certificate.certificate_url}
        
        user = User.query.get(certificate.user_id)
        course = Course.query.get(certificate.course_id)
        
        if not user or not course:
            raise ValueError("Usuário ou curso não encontrado")
        
        template_path = None
        if course.certificate_template_id:
            template = CertificateTemplate.query.get(course.certificate_template_id)
            if template:
                template_path = template.template_path
        
        issued_date = certificate.issued_at.strftime('%d/%m/%Y') if certificate.issued_at else datetime.utcnow().strftime('%d/%m/%Y')
        user_cpf = getattr(user, 'cpf', None) or ""
        
        try:
            # Chamada Interna para o Gerador com Layout Calibrado
            certificate_url = CertificateController._generate_pdf_internal(
                certificate.certificate_number,
                user.name,
                issued_date,
                course.code,
                course.title,
                template_path=template_path,
                location=getattr(certificate, 'user_location', None),
                user_cpf=user_cpf
            )
            certificate.certificate_url = certificate_url
            db.session.commit()
            return {'success': True, 'certificate_url': certificate_url}
        except Exception as e:
            db.session.rollback()
            raise e

    @staticmethod
    def _generate_pdf_internal(certificate_number, user_name, issued_date, course_code, course_title, template_path=None, location=None, user_cpf=None):
        """
        Chama o gerador apropriado baseado no template detectado
        """
        # Detectar tipo de template
        template_str = template_path.lower() if template_path else ""
        
        # Selecionar o gerador apropriado
        if '06' in template_str:
            generator = gen_pdf_06
        elif '33' in template_str:
            generator = gen_pdf_33
        elif '20' in template_str:
            generator = gen_pdf_20
        elif '18' in template_str:
            generator = gen_pdf_18
        elif '35' in template_str:
            generator = gen_pdf_35
        else:
            generator = gen_pdf_default  # Default para outros templates
        
        # Chamar o gerador com os parâmetros
        try:
            return generator(
                certificate_number=certificate_number,
                user_name=user_name,
                course_code=course_code,
                course_title=course_title,
                issued_date=issued_date,
                template_path=template_path,
                user_location=location,
                user_cpf=user_cpf
            )
        except Exception as e:
            print(f"Erro ao chamar gerador {generator.__name__}: {e}")
            # Fallback para o gerador padrão se houver erro
            if generator != gen_pdf_default:
                try:
                    return gen_pdf_default(
                        certificate_number=certificate_number,
                        user_name=user_name,
                        course_code=course_code,
                        course_title=course_title,
                        issued_date=issued_date,
                        template_path=template_path,
                        user_location=location,
                        user_cpf=user_cpf
                    )
                except Exception as fallback_e:
                    print(f"Erro no fallback: {fallback_e}")
            raise e