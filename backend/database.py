from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import event
from sqlalchemy.engine import Engine
import sqlite3

db = SQLAlchemy()

@event.listens_for(Engine, "connect")
def set_sqlite_pragma(dbapi_conn, connection_record):
    """Habilita foreign keys no SQLite"""
    if isinstance(dbapi_conn, sqlite3.Connection):
        cursor = dbapi_conn.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

def init_db(app):
    """Inicializa o banco de dados"""
    db.init_app(app)
    
    with app.app_context():
        # Importar todos os modelos para que sejam registrados
        from models import User, Course, Video, Quiz, Enrollment, VideoProgress, QuizAttempt, Certificate, CertificateTemplate
        
        # Criar todas as tabelas
        db.create_all()
        
        # Criar usuário admin padrão se não existir
        admin = User.query.filter_by(email="admin@consultech.com").first()
        if not admin:
            admin = User(
                name="Administrador",
                email="admin@consultech.com",
                password="admin123",
                role="admin"
            )
            db.session.add(admin)
            db.session.commit()
        
        # Criar template de certificado NR 12 padrão se não existir
        # Verificar se a tabela certificate_templates existe antes de tentar inserir
        from sqlalchemy import inspect
        inspector = inspect(db.engine)
        
        if inspector.has_table('certificate_templates'):
            template_nr12 = CertificateTemplate.query.filter_by(template_path='certificadonr12.pdf').first()
            if not template_nr12:
                # Verificar se o arquivo PDF existe
                from config import Config
                template_path = Config.BASE_DIR / "backend" / "certificados" / "certificadonr12.pdf"
                
                if template_path.exists():
                    template_nr12 = CertificateTemplate(
                        name='NR 12',
                        template_path='certificadonr12.pdf',
                        description='Certificado NR 12 - Segurança no trabalho em Máquinas e Equipamentos',
                        is_active=True
                    )
                    db.session.add(template_nr12)
                    db.session.commit()
                    print("✓ Template de certificado NR 12 criado automaticamente")
                else:
                    print(f"⚠ Arquivo de template não encontrado: {template_path}")
            else:
                # Garantir que o template está ativo
                if not template_nr12.is_active:
                    template_nr12.is_active = True
                    db.session.commit()
                print("✓ Template de certificado NR 12 já existe e está ativo")
