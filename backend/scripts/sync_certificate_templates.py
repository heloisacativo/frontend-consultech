"""
Script para sincronizar templates de certificado com os arquivos PDF na pasta certificados
Detecta automaticamente todos os PDFs e cria/atualiza os templates no banco
"""
from pathlib import Path
import sys
import re

# Adicionar o diretório raiz ao path
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from backend.database import db
from backend.models import CertificateTemplate
from backend.app import create_app

def extract_name_from_filename(filename):
    """Extrai um nome legível do nome do arquivo"""
    # Remove extensão
    name = filename.replace('.pdf', '').replace('.PDF', '')
    
    # Tenta extrair padrões comuns como "NR 12", "certificado-nr12", etc.
    # Procura por "NR" seguido de números
    nr_match = re.search(r'[Nn][Rr][\s\-_]?(\d+)', name, re.IGNORECASE)
    if nr_match:
        nr_number = nr_match.group(1)
        return f"NR {nr_number}"
    
    # Se não encontrar padrão NR, capitaliza e limpa o nome
    name = name.replace('_', ' ').replace('-', ' ')
    name = ' '.join(word.capitalize() for word in name.split())
    
    return name

def sync_templates():
    """Sincroniza templates com arquivos PDF na pasta certificados"""
    app = create_app()
    
    with app.app_context():
        certificados_dir = Path(__file__).parent.parent / "certificados"
        
        if not certificados_dir.exists():
            print(f"❌ Diretório de certificados não encontrado: {certificados_dir}")
            return
        
        # Buscar todos os arquivos PDF
        pdf_files = list(certificados_dir.glob("*.pdf")) + list(certificados_dir.glob("*.PDF"))
        
        if not pdf_files:
            print(f"❌ Nenhum arquivo PDF encontrado em {certificados_dir}")
            return
        
        print(f"📄 Encontrados {len(pdf_files)} arquivo(s) PDF:")
        
        created_count = 0
        updated_count = 0
        
        for pdf_file in pdf_files:
            filename = pdf_file.name
            template_path = filename  # Caminho relativo ao diretório certificados
            
            # Verificar se já existe template com este caminho
            existing = CertificateTemplate.query.filter_by(template_path=template_path).first()
            
            if existing:
                # Atualizar se necessário
                if not existing.is_active:
                    existing.is_active = True
                    updated_count += 1
                    print(f"  ✓ Ativado: {existing.name} ({filename})")
                else:
                    print(f"  ⊙ Já existe: {existing.name} ({filename})")
            else:
                # Criar novo template
                name = extract_name_from_filename(filename)
                description = f"Certificado {name}"
                
                template = CertificateTemplate(
                    name=name,
                    template_path=template_path,
                    description=description,
                    is_active=True
                )
                db.session.add(template)
                created_count += 1
                print(f"  + Criado: {name} ({filename})")
        
        db.session.commit()
        
        print(f"\n✅ Sincronização concluída:")
        print(f"   - Criados: {created_count}")
        print(f"   - Atualizados: {updated_count}")
        print(f"   - Total de templates ativos: {CertificateTemplate.query.filter_by(is_active=True).count()}")

if __name__ == '__main__':
    sync_templates()
