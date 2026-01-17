from models import Certificate, User, Course, Enrollment, CertificateTemplate
from database import db
from datetime import datetime
import uuid
from utils.certificate_generator import generate_certificate_pdf
from config import Config
from sqlalchemy.orm import joinedload

class CertificateController:
    @staticmethod
    def get_all(user_id=None):
        """Lista todos os certificados com filtro opcional"""
        # Usar joinedload para garantir que os relacionamentos sejam carregados
        query = Certificate.query.options(
            joinedload(Certificate.course),
            joinedload(Certificate.user)
        )
        
        if user_id:
            query = query.filter_by(user_id=user_id)
        
        # Ordenar por data de emissão (mais recentes primeiro)
        query = query.order_by(Certificate.issued_at.desc())
        
        certificates = query.all()
        
        # Debug: verificar quantos certificados foram encontrados
        print(f"[CERTIFICATE GET_ALL DEBUG] user_id={user_id}, encontrados {len(certificates)} certificados")
        for cert in certificates:
            course_info = f"{cert.course.code} - {cert.course.title}" if cert.course else f"Curso ID: {cert.course_id}"
            print(f"  - Certificado ID: {cert.id}, Curso: {course_info}, Número: {cert.certificate_number}")
        
        result = [cert.to_dict(include_relations=True) for cert in certificates]
        
        # Debug: verificar quantos certificados foram retornados no resultado
        print(f"[CERTIFICATE GET_ALL DEBUG] Retornando {len(result)} certificados no resultado")
        
        return result
    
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
                    
                    # Usar valores do certificado existente ou valores fornecidos
                    existing_issuer_location = getattr(existing, 'issuer_location', None) or issuer_location
                    existing_user_location = getattr(existing, 'user_location', None) or user_location
                    # SEMPRE pegar CPF do usuário atual do banco de dados para a assinatura
                    existing_user_cpf = getattr(user, 'cpf', None) or ""
                    
                    # Debug: verificar dados do usuário ao regenerar
                    print(f"[CERTIFICATE REGENERATE DEBUG] Regenerando certificado existente:")
                    print(f"  - Nome: {user.name}")
                    print(f"  - CPF: {existing_user_cpf}")
                    print(f"  - User ID: {user.id}")
                    
                    certificate_url = generate_certificate_pdf(
                        existing.certificate_number,
                        user.name,  # SEMPRE usar o nome do usuário do banco de dados
                        course.code,
                        course.title,
                        issued_date,
                        template_path=template_path,
                        issuer_location=existing_issuer_location,
                        issuer_name=None,  # Não usar mais issuer_name na assinatura
                        issuer_cpf=None,   # Não usar mais issuer_cpf na assinatura
                        user_location=existing_user_location,
                        user_cpf=existing_user_cpf  # SEMPRE usar CPF do usuário do banco de dados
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
        
        # Pegar CPF do usuário para a assinatura (não usar issuer)
        user_cpf = getattr(user, 'cpf', None) or ""
        
        # Debug: verificar dados do usuário
        print(f"[CERTIFICATE DEBUG] Gerando certificado para usuário:")
        print(f"  - Nome: {user.name}")
        print(f"  - CPF: {user_cpf}")
        print(f"  - User ID: {user.id}")
        
        try:
            certificate_url = generate_certificate_pdf(
                certificate_number,
                user.name,  # Nome do usuário do banco de dados
                course.code,
                course.title,
                issued_date,
                template_path=template_path,
                issuer_location=issuer_location,  # Pode ser None, usado apenas para localização
                issuer_name=None,  # Não usar mais issuer_name na assinatura
                issuer_cpf=None,   # Não usar mais issuer_cpf na assinatura
                user_location=user_location,
                user_cpf=user_cpf  # CPF do usuário para a assinatura
            )
        except Exception as e:
            print(f"Erro ao gerar PDF do certificado: {e}")
            certificate_url = None
        
        certificate = Certificate(
            user_id=user_id,
            course_id=course_id,
            certificate_number=certificate_number,
            certificate_url=certificate_url,
            issuer_location=issuer_location,  # Pode ser None
            issuer_name=None,  # Não usar mais issuer_name
            issuer_cpf=None,   # Não usar mais issuer_cpf
            user_location=user_location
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
            # Usar valores do certificado
            cert_issuer_location = getattr(certificate, 'issuer_location', None)
            cert_user_location = getattr(certificate, 'user_location', None)
            # SEMPRE pegar CPF do usuário atual do banco de dados para a assinatura
            cert_user_cpf = getattr(user, 'cpf', None) or ""
            
            # Debug: verificar dados do usuário ao gerar PDF existente
            print(f"[CERTIFICATE PDF EXISTING DEBUG] Gerando PDF para certificado existente:")
            print(f"  - Nome: {user.name}")
            print(f"  - CPF: {cert_user_cpf}")
            print(f"  - User ID: {user.id}")
            
            certificate_url = generate_certificate_pdf(
                certificate.certificate_number,
                user.name,  # SEMPRE usar o nome do usuário do banco de dados
                course.code,
                course.title,
                issued_date,
                template_path=template_path,
                issuer_location=cert_issuer_location,
                issuer_name=None,  # Não usar mais issuer_name na assinatura
                issuer_cpf=None,   # Não usar mais issuer_cpf na assinatura
                user_location=cert_user_location,
                user_cpf=cert_user_cpf  # SEMPRE usar CPF do usuário do banco de dados
            )
            certificate.certificate_url = certificate_url
            db.session.commit()
            return {'success': True, 'certificate_url': certificate_url}
        except Exception as e:
            db.session.rollback()
            raise e
