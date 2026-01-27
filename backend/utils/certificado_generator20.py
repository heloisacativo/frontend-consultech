"""
Script de teste visual para ajustar posições no Certificado NR20
Execute este arquivo diretamente: python teste_visual_real.py
"""
import sys
from pathlib import Path

# Adicionar o diretório backend ao path para importar config
sys.path.insert(0, str(Path(__file__).parent.parent))

from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import black
from pypdf import PdfReader, PdfWriter
from io import BytesIO
from config import Config

def generate_certificate_pdf(certificate_number: str, user_name: str, course_code: str, course_title: str, issued_date: str, template_path: str = None, issuer_location: str = None, issuer_name: str = None, issuer_cpf: str = None, user_location: str = None, user_cpf: str = None) -> str:
    """
    Gera um PDF de certificado usando o template NR20 com as coordenadas calibradas.
    """
    # 1. Configuração de Caminhos
    if template_path:
        if not Path(template_path).is_absolute():
            template_path_obj = Config.BASE_DIR / "backend" / "certificados" / template_path
        else:
            template_path_obj = Path(template_path)
    else:
        # Default para NR20
        template_path_obj = Config.BASE_DIR / "backend" / "certificados" / "certificadonr20.pdf"
    
    if not template_path_obj.exists():
        raise FileNotFoundError(f"Template de certificado não encontrado: {template_path_obj}")
    
    filename = f"{certificate_number}.pdf"
    output_path = Config.CERTIFICATES_DIR / filename
    
    try:
        reader = PdfReader(str(template_path_obj))
        writer = PdfWriter()
        
        # Add all pages from the template
        for page in reader.pages:
            writer.add_page(page)
        
        # Get dimensions from the first page for overlay
        first_page = writer.pages[0]
        width = float(first_page.mediabox.width)
        height = float(first_page.mediabox.height)
        
        packet = BytesIO()
        c = canvas.Canvas(packet, pagesize=(width, height))
        c.setFillColor(black)
        
        # --- COORDENADAS NR20 ---
        
        # 1. NOME GRANDE NO CENTRO (Título)
        c.setFont("Helvetica-Bold", 24)
        nome_width = c.stringWidth(user_name, "Helvetica-Bold", 24)
        c.drawString((width - nome_width) / 2, height * 0.55, user_name)

        # 2. DATA (X=0.27, Y=0.496, Fonte=16)
        c.setFont("Helvetica-Bold", 16)
        c.drawString(width * 0.27, height * 0.496, issued_date)

        # 3. LOCAL (X=0.52, Y=0.472, Fonte=15)
        location_text = user_location or issuer_location or "MANAUS/AM"
        c.setFont("Helvetica-Bold", 15)
        c.drawString(width * 0.52, height * 0.472, location_text.upper())

        # 4. ÁREA DA ASSINATURA (CENTRALIZADA EIXO X=0.80)
        center_x = width * 0.80
        pos_y = height * 0.155
        offset_nome = 14
        
        txt_nome = user_name.upper()
        txt_cpf = f"CPF: {user_cpf or ''}"
        
        c.setFont("Helvetica", 11)
        
        # Calcular largura para centralizar perfeitamente
        w_nome = c.stringWidth(txt_nome, "Helvetica", 11)
        w_cpf = c.stringWidth(txt_cpf, "Helvetica", 11)
        
        start_x_nome = center_x - (w_nome / 2)
        start_x_cpf = center_x - (w_cpf / 2)

        c.drawString(start_x_nome, pos_y + offset_nome, txt_nome)
        c.drawString(start_x_cpf, pos_y, txt_cpf)

        # Finalização
        c.save()
        packet.seek(0)
        overlay = PdfReader(packet).pages[0]
        writer.pages[0].merge_page(overlay)
        
        with open(str(output_path), "wb") as f:
            writer.write(f)
            
        return f"/certificates/{filename}"
        
    except Exception as e:
        raise Exception(f"Erro ao processar PDF: {str(e)}")

# --- BLOCO DE EXECUÇÃO DO TESTE (NR20) ---
if __name__ == "__main__":
    try:
        # Dados de teste
        certificate_number = "TEST-NR20-VISUAL"
        user_name = "Maria da Silva"
        course_code = "NR20"
        course_title = "Segurança com Inflamáveis e Combustíveis"
        issued_date = "17/01/2026"
        user_location = "MANAUS/AM"
        user_cpf = "123.456.789-00"
        
        print(f"Gerando teste para NR20...")
        
        result = generate_certificate_pdf(
            certificate_number=certificate_number,
            user_name=user_name,
            course_code=course_code,
            course_title=course_title,
            issued_date=issued_date,
            template_path="certificadonr20.pdf",
            user_location=user_location,
            user_cpf=user_cpf
        )
        
        print(f"✅ Certificado de teste gerado com sucesso!")
        print(f"URL: {result}")
        print(f"Arquivo físico: backend/public/certificates/{certificate_number}.pdf")
        
    except Exception as e:
        print(f"❌ Erro no teste: {e}")

# --- CONFIGURAÇÕES DE REFERÊNCIA (MANTIDAS PARA AJUSTES) ---
TEMPLATE_PATH = "backend/certificados/certificadonr20.pdf" 
OUTPUT_PATH = "teste_visual_nr20.pdf"

# Dados de Teste (Use um nome curto e um longo para testar se quiser)
NOME_ALUNO = "Maria da Silva" 
DATA_CONCLUSAO = "17/01/2026"
LOCAL_CURSO = "MANAUS/AM"
CPF_ALUNO = "123.456.789-00"

# --- AJUSTE ESTES VALORES AQUI PARA MOVER OS ELEMENTOS ---
DATA_X_PCT = 0.27    # Posição X da Data (0.0 = esquerda, 1.0 = direita)
DATA_Y_PCT = 0.496   # Posição Y da Data (0.0 = baixo, 1.0 = cima)
LOCAL_X_PCT = 0.52   # Posição X do Local
LOCAL_Y_PCT = 0.472  # Posição Y do Local

# --- CONFIGURAÇÃO DA ASSINATURA ---
# IMPORTANTE: Agora este valor representa o CENTRO da assinatura, não o início.
# 0.80 costuma ser um bom centro para assinatura no canto direito.
ASSINATURA_CENTER_X_PCT = 0.80
CPF_Y_PCT = 0.155    
OFFSET_NOME = 14  # Distância entre nome e CPF
# ---------------------------------------------------------