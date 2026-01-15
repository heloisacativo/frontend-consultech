"""
Utilitário para gerar PDFs de certificados usando o template ConsulTech NR 12
Usa o PDF template existente e adiciona nome e data nas posições corretas
"""
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import black
from pypdf import PdfReader, PdfWriter
from pathlib import Path
from config import Config
from io import BytesIO
from datetime import datetime

def generate_certificate_pdf(certificate_number: str, user_name: str, course_code: str, course_title: str, issued_date: str, template_path: str = None) -> str:
    """
    Gera um PDF de certificado usando o template existente e adiciona nome e data
    O template é idêntico, apenas adiciona o nome do aluno e a data nas posições corretas
    
    Args:
        certificate_number: Número do certificado
        user_name: Nome do usuário
        course_code: Código do curso
        course_title: Título do curso
        issued_date: Data de emissão (formato DD/MM/YYYY)
        template_path: Caminho do template PDF (opcional, usa padrão se não fornecido)
    """
    # Caminho do template - usa o fornecido ou o padrão
    if template_path:
        # Se for um caminho relativo, assume que está em backend/certificados
        if not Path(template_path).is_absolute():
            template_path_obj = Config.BASE_DIR / "backend" / "certificados" / template_path
        else:
            template_path_obj = Path(template_path)
    else:
        # Template padrão
        template_path_obj = Config.BASE_DIR / "backend" / "certificados" / "certificadonr12.pdf"
    
    if not template_path_obj.exists():
        raise FileNotFoundError(f"Template de certificado não encontrado: {template_path_obj}")
    
    # Criar nome do arquivo de saída
    filename = f"{certificate_number}.pdf"
    output_path = Config.CERTIFICATES_DIR / filename
    
    try:
        # Ler o PDF original
        reader = PdfReader(str(template_path_obj))
        writer = PdfWriter()
        
        # Adicionar todas as páginas do PDF original
        for page in reader.pages:
            writer.add_page(page)
        
        # Criar uma camada de texto com ReportLab
        packet = BytesIO()
        can = canvas.Canvas(packet, pagesize=letter)
        
        # Obter dimensões da primeira página
        first_page = reader.pages[0]
        page_width = float(first_page.mediabox.width)
        page_height = float(first_page.mediabox.height)
        
        # Configurar o canvas com as dimensões corretas
        can.setPageSize((page_width, page_height))
        
        # Escrever o nome (centralizado, posição ajustada)
        can.setFont("Helvetica-Bold", 24)
        can.setFillColor(black)
        # Centralizar o nome horizontalmente
        nome_width = can.stringWidth(user_name, "Helvetica-Bold", 24)
        can.drawString((page_width - nome_width) / 2, page_height * 0.55, user_name)
        
        # Escrever apenas a data (movido 25.4% para a esquerda do centro)
        tamanho_fonte_data = 17  # Tamanho da fonte da data
        can.setFont("Helvetica-Bold", tamanho_fonte_data)
        data_width = can.stringWidth(issued_date, "Helvetica-Bold", tamanho_fonte_data)
        # Posição central menos 25.4% da largura da página para mover à esquerda
        pos_x_data = (page_width - data_width) / 2 - page_width * 0.254
        can.drawString(pos_x_data, page_height * 0.435, issued_date)
        
        can.save()
        
        # Ler a camada de texto criada
        packet.seek(0)
        overlay_reader = PdfReader(packet)
        overlay_page = overlay_reader.pages[0]
        
        # Mesclar a camada de texto com a primeira página do certificado
        first_page = writer.pages[0]
        first_page.merge_page(overlay_page)
        
        # Salvar o PDF final
        with open(str(output_path), 'wb') as output_file:
            writer.write(output_file)
        
        # Retornar URL relativa
        return f"/certificates/{filename}"
        
    except Exception as e:
        raise Exception(f"Erro ao processar PDF: {str(e)}")
