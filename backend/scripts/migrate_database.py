"""
Script para migrar o banco de dados e adicionar as novas colunas e tabelas
Execute este script para atualizar o banco de dados com as novas funcionalidades
"""
from pathlib import Path
import sys

# Adicionar o diretório raiz ao path
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from backend.database import db
from backend.app import create_app
from sqlalchemy import text, inspect

def migrate_database():
    """Migra o banco de dados adicionando novas colunas e tabelas"""
    app = create_app()
    
    with app.app_context():
        inspector = inspect(db.engine)
        
        # Verificar se a tabela certificate_templates existe
        if not inspector.has_table('certificate_templates'):
            print("Criando tabela certificate_templates...")
            db.create_all()
            print("✓ Tabela certificate_templates criada")
        else:
            print("✓ Tabela certificate_templates já existe")
        
        # Verificar se a coluna image_url existe na tabela courses
        courses_columns = [col['name'] for col in inspector.get_columns('courses')]
        
        if 'image_url' not in courses_columns:
            print("Adicionando coluna image_url à tabela courses...")
            try:
                db.session.execute(text("ALTER TABLE courses ADD COLUMN image_url VARCHAR(500)"))
                db.session.commit()
                print("✓ Coluna image_url adicionada")
            except Exception as e:
                print(f"Erro ao adicionar image_url: {e}")
                db.session.rollback()
        else:
            print("✓ Coluna image_url já existe")
        
        # Verificar se a coluna certificate_template_id existe na tabela courses
        if 'certificate_template_id' not in courses_columns:
            print("Adicionando coluna certificate_template_id à tabela courses...")
            try:
                db.session.execute(text("ALTER TABLE courses ADD COLUMN certificate_template_id INTEGER"))
                db.session.execute(text("""
                    CREATE INDEX IF NOT EXISTS idx_courses_certificate_template_id 
                    ON courses(certificate_template_id)
                """))
                db.session.commit()
                print("✓ Coluna certificate_template_id adicionada")
            except Exception as e:
                print(f"Erro ao adicionar certificate_template_id: {e}")
                db.session.rollback()
        else:
            print("✓ Coluna certificate_template_id já existe")
        
        print("\n✓ Migração concluída!")

if __name__ == '__main__':
    migrate_database()
