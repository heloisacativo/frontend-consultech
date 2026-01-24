"""
Utilitário para gerar PDFs de certificados usando o template ConsulTech NR 12
Usa o PDF template existente e adiciona nome, data e assinatura nas posições corretas
"""
import sys
from pathlib import Path

# Adicionar o diretório backend ao path
sys.path.insert(0, str(Path(__file__).parent.parent))

from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import black
from pypdf import PdfReader, PdfWriter
from pathlib import Path
from config import Config
from io import BytesIO

def generate_certificate_pdf(certificate_number: str, user_name: str, course_code: str, course_title: str, issued_date: str, template_path: str = None, issuer_location: str = None, issuer_name: str = None, issuer_cpf: str = None, user_location: str = None, user_cpf: str = None) -> str:
    """
    Gera um PDF de certificado usando o template existente.
    Aplica lógica de centralização para a assinatura e posicionamento calibrado para data/local.
    """
    # ---------------------------------------------------------
    # 1. CONFIGURAÇÃO DE CAMINHOS E ARQUIVOS
    # ---------------------------------------------------------
    if template_path:
        if not Path(template_path).is_absolute():
            template_path_obj = Config.BASE_DIR / "backend" / "certificados" / template_path
        else:
            template_path_obj = Path(template_path)
    else:
        template_path_obj = Config.BASE_DIR / "backend" / "certificados" / "certificadonr12.pdf"
    
    if not template_path_obj.exists():
        raise FileNotFoundError(f"Template de certificado não encontrado: {template_path_obj}")
    
    filename = f"{certificate_number}.pdf"
    output_path = Config.CERTIFICATES_DIR / filename
    
    try:
        # Ler o PDF original
        reader = PdfReader(str(template_path_obj))
        writer = PdfWriter()
        
        # Copiar páginas originais
        for page in reader.pages:
            writer.add_page(page)
        
        # Preparar overlay com ReportLab
        packet = BytesIO()
        
        # Obter dimensões
        first_page = reader.pages[0]
        page_width = float(first_page.mediabox.width)
        page_height = float(first_page.mediabox.height)
        
        can = canvas.Canvas(packet, pagesize=(page_width, page_height))
        can.setFillColor(black)
        
        # Tratamento de dados seguros
        safe_user_name = user_name or ""
        safe_user_cpf = user_cpf or ""
        
        # ---------------------------------------------------------
        # 2. NOME DO ALUNO (TÍTULO CENTRAL)
        # ---------------------------------------------------------
        can.setFont("Helvetica-Bold", 24)
        nome_width = can.stringWidth(safe_user_name, "Helvetica-Bold", 24)
        can.drawString((page_width - nome_width) / 2, page_height * 0.55, safe_user_name)
        
        # ---------------------------------------------------------
        # 3. DATA E LOCAL
        # ---------------------------------------------------------
        pos_y_linha_texto = page_height * 0.435
        
        # Data (Posição 18%)
        if issued_date:
            can.setFont("Helvetica-Bold", 17)
            can.drawString(page_width * 0.18, pos_y_linha_texto, issued_date)
            
        # Local (Posição 77%)
        location_text = user_location or issuer_location or Config.DEFAULT_ISSUER_LOCATION
        if location_text:
            can.setFont("Helvetica-Bold", 17)
            can.drawString(page_width * 0.77, pos_y_linha_texto, location_text.upper())
            
        # ---------------------------------------------------------
        # 4. ASSINATURA (CENTRALIZADA NO EIXO)
        # ---------------------------------------------------------
        # Configurações do Teste Visual
        ASSINATURA_CENTER_X_PCT = 0.80  # Eixo central da assinatura (82%)
        ASSINATURA_Y_PCT = 0.155        # Altura base
        OFFSET_NOME = 14                # Distância vertical entre Nome e CPF
        
        center_x = page_width * ASSINATURA_CENTER_X_PCT
        pos_y_base = page_height * ASSINATURA_Y_PCT
        
        can.setFont("Helvetica", 11)
        
        # A) Nome na Assinatura (Centralizado em relação ao eixo)
        if safe_user_name:
            txt_nome_ass = safe_user_name.upper()
            w_nome = can.stringWidth(txt_nome_ass, "Helvetica", 11)
            # Math: Centro do Eixo - Metade do Texto
            start_x_nome = center_x - (w_nome / 2)
            can.drawString(start_x_nome, pos_y_base + OFFSET_NOME, txt_nome_ass)
            
        # B) CPF na Assinatura (Centralizado em relação ao eixo)
        if safe_user_cpf:
            txt_cpf_ass = f"CPF: {safe_user_cpf}"
            w_cpf = can.stringWidth(txt_cpf_ass, "Helvetica", 11)
            # Math: Centro do Eixo - Metade do Texto
            start_x_cpf = center_x - (w_cpf / 2)
            can.drawString(start_x_cpf, pos_y_base, txt_cpf_ass)

        # ---------------------------------------------------------
        # 5. FINALIZAÇÃO
        # ---------------------------------------------------------
        can.save()
        
        packet.seek(0)
        overlay_reader = PdfReader(packet)
        overlay_page = overlay_reader.pages[0]
        
        writer.pages[0].merge_page(overlay_page)
        
        with open(str(output_path), 'wb') as output_file:
            writer.write(output_file)
        
        return f"/certificates/{filename}"
        
    except Exception as e:
        raise Exception(f"Erro ao processar PDF: {str(e)}")