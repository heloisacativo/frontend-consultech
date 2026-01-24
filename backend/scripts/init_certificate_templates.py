"""
Script para inicializar os templates de certificado disponíveis
Execute este script uma vez para criar os templates padrão
"""
from pathlib import Path
import sys

# Adicionar o diretório raiz e backend ao path
sys.path.insert(0, str(Path(__file__).parent.parent.parent))
sys.path.insert(0, str(Path(__file__).parent.parent))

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
                'name': 'NR 06',
                'template_path': 'certificadonr06.pdf',
                'description': 'Certificado NR 06 - Equipamentos de Proteção Individual - EPI',
                'is_active': True
            },
            {
                'name': 'NR 12',
                'template_path': 'certificadonr12.pdf',
                'description': 'Certificado NR 12 - Segurança no trabalho em Máquinas e Equipamentos',
                'is_active': True
            },
            {
                'name': 'NR 18',
                'template_path': 'certificadonr18.pdf',
                'description': 'Certificado NR 18 - Sistema Elétrico de Potência e Comando',
                'is_active': True
            },
            {
                'name': 'NR 20',
                'template_path': 'certificadonr20.pdf',
                'description': 'Certificado NR 20 - Segurança com Inflamáveis e Combustíveis',
                'is_active': True
            },
            {
                'name': 'NR 33',
                'template_path': 'certificadonr33.pdf',
                'description': 'Certificado NR 33 - Segurança e Saúde nos Trabalhos em Espaços Confinados',
                'is_active': True
            },
            {
                'name': 'NR 35',
                'template_path': 'certificadonr35.pdf',
                'description': 'Certificado NR 35 - Trabalho em Altura',
                'is_active': True
            },
        ]
        
        for template_data in templates:
            template = CertificateTemplate(**template_data)
            db.session.add(template)
        
        db.session.commit()
        print(f"✓ Criados {len(templates)} templates de certificado")

if __name__ == '__main__':
    init_templates()
