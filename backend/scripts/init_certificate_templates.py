"""
Script para inicializar os templates de certificado disponíveis
Execute este script uma vez para criar os templates padrão
"""
from pathlib import Path
import sys

# Adicionar o diretório raiz ao path
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from backend.database import db
from backend.models import CertificateTemplate
from backend.app import create_app

def init_templates():
    """Inicializa os templates de certificado"""
    app = create_app()
    
    with app.app_context():
        # Verificar se já existem templates
        existing = CertificateTemplate.query.count()
        if existing > 0:
            print(f"Já existem {existing} templates. Pulando criação.")
            return
        
        # Templates padrão (você pode adicionar mais conforme necessário)
        templates = [
            {
                'name': 'NR 12',
                'template_path': 'certificadonr12.pdf',
                'description': 'Certificado NR 12 - Segurança no trabalho em Máquinas e Equipamentos',
                'is_active': True
            },
            # Adicione mais templates aqui quando tiver os arquivos PDF
            # {
            #     'name': 'NR 10',
            #     'template_path': 'certificadonr10.pdf',
            #     'description': 'Certificado NR 10 - Segurança em Instalações e Serviços em Eletricidade',
            #     'is_active': True
            # },
        ]
        
        for template_data in templates:
            template = CertificateTemplate(**template_data)
            db.session.add(template)
        
        db.session.commit()
        print(f"✓ Criados {len(templates)} templates de certificado")

if __name__ == '__main__':
    init_templates()
