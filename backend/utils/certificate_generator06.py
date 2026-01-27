"""
Script de teste visual para ajustar posições no Certificado NR12
Execute este arquivo diretamente: python teste_visual_real.py
"""
import sys
from pathlib import Path

# Adicionar o diretório backend ao path
sys.path.insert(0, str(Path(__file__).parent.parent))

from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import black
from pypdf import PdfReader, PdfWriter
from io import BytesIO
from pathlib import Path
from config import Config

def generate_certificate_pdf(certificate_number: str, user_name: str, course_code: str, course_title: str, issued_date: str, template_path: str = None, issuer_location: str = None, issuer_name: str = None, issuer_cpf: str = None, user_location: str = None, user_cpf: str = None) -> str:
    """
    Gera um PDF de certificado usando o template NR06.
    """
    if template_path:
        if not Path(template_path).is_absolute():
            template_path_obj = Config.BASE_DIR / "backend" / "certificados" / template_path
        else:
            template_path_obj = Path(template_path)
    else:
        template_path_obj = Config.BASE_DIR / "backend" / "certificados" / "certificadonr06.pdf"
    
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
        
        # 1. NOME GRANDE NO CENTRO (Título)
        c.setFont("Helvetica-Bold", 24)
        nome_width = c.stringWidth(user_name, "Helvetica-Bold", 24)
        c.drawString((width - nome_width) / 2, height * 0.55, user_name)

        # 2. DATA
        c.setFont("Helvetica-Bold", 17)
        c.drawString(width * 0.099, height * 0.424, issued_date)

        # 3. LOCAL
        location_text = user_location or issuer_location or "MANAUS/AM"
        c.setFont("Helvetica-Bold", 17)
        c.drawString(width * 0.605, height * 0.424, location_text.upper())

        # 4. ÁREA DA ASSINATURA (CENTRALIZADA)
        center_x = width * 0.80
        pos_y = height * 0.155
        offset_nome = 14
        
        txt_nome = user_name.upper()
        txt_cpf = f"CPF: {user_cpf or ''}"
        
        c.setFont("Helvetica", 11)
        
        w_nome = c.stringWidth(txt_nome, "Helvetica", 11)
        w_cpf = c.stringWidth(txt_cpf, "Helvetica", 11)
        
        start_x_nome = center_x - (w_nome / 2)
        start_x_cpf = center_x - (w_cpf / 2)

        c.drawString(start_x_nome, pos_y + offset_nome, txt_nome)
        c.drawString(start_x_cpf, pos_y, txt_cpf)

        c.save()
        packet.seek(0)
        overlay = PdfReader(packet).pages[0]
        writer.pages[0].merge_page(overlay)
        
        with open(str(output_path), "wb") as f:
            writer.write(f)
            
        return f"/certificates/{filename}"
        
    except Exception as e:
        raise Exception(f"Erro ao processar PDF: {str(e)}")

# --- TESTE VISUAL PARA NR06 ---
if __name__ == "__main__":
    try:
        # Dados de teste
        certificate_number = "TEST-NR06-001"
        user_name = "Maria da Silva"
        course_code = "NR06"
        course_title = "Equipamentos de Proteção Individual"
        issued_date = "17/01/2026"
        user_location = "MANAUS/AM"
        user_cpf = "123.456.789-00"
        
        result = generate_certificate_pdf(
            certificate_number=certificate_number,
            user_name=user_name,
            course_code=course_code,
            course_title=course_title,
            issued_date=issued_date,
            template_path="certificadonr06.pdf",
            user_location=user_location,
            user_cpf=user_cpf
        )
        
        print(f"✅ Certificado de teste gerado: {result}")
        print(f"Arquivo criado em: backend/public/certificates/{certificate_number}.pdf")
        
    except Exception as e:
        print(f"❌ Erro no teste: {e}")

# --- CONFIGURAÇÕES ANTIGAS (MANTIDAS PARA REFERÊNCIA) ---
TEMPLATE_PATH = "backend/certificados/certificadonr06.pdf" 
OUTPUT_PATH = "teste_visual_corrigido.pdf"

# Dados de Teste (Use um nome curto e um longo para testar se quiser)
NOME_ALUNO = "Maria da Silva" 
DATA_CONCLUSAO = "17/01/2026"
LOCAL_CURSO = "MANAUS/AM"
CPF_ALUNO = "123.456.789-00"

# --- AJUSTE ESTES VALORES AQUI PARA MOVER OS ELEMENTOS ---
DATA_X_PCT = 0.099    # Posição X da Data
LOCAL_X_PCT = 0.605  # Posição X do Local

# --- CONFIGURAÇÃO DA ASSINATURA ---
# IMPORTANTE: Agora este valor representa o CENTRO da assinatura, não o início.
# 0.82 costuma ser um bom centro para assinatura no canto direito.
ASSINATURA_CENTER_X_PCT = 0.80
CPF_Y_PCT = 0.155    
# ---------------------------------------------------------

# --- AJUSTE ESTES VALORES AQUI PARA MOVER OS ELEMENTOS ---
DATA_X_PCT = 0.099    # Posição X da Data
LOCAL_X_PCT = 0.605  # Posição X do Local

# --- CONFIGURAÇÃO DA ASSINATURA ---
# IMPORTANTE: Agora este valor representa o CENTRO da assinatura, não o início.
# 0.82 costuma ser um bom centro para assinatura no canto direito.
ASSINATURA_CENTER_X_PCT = 0.80
CPF_Y_PCT = 0.155    
# ---------------------------------------------------------

def gerar_teste_corrigido():
    try:
        reader = PdfReader(TEMPLATE_PATH)
        writer = PdfWriter()
        page = reader.pages[0]
        writer.add_page(page)
        
        width = float(page.mediabox.width)
        height = float(page.mediabox.height)
        
        print(f"Dimensões: {width:.1f} x {height:.1f}")

        packet = BytesIO()
        c = canvas.Canvas(packet, pagesize=(width, height))
        c.setFillColor(black)
        
        # 1. NOME GRANDE NO CENTRO (Título)
        c.setFont("Helvetica-Bold", 24)
        nome_width = c.stringWidth(NOME_ALUNO, "Helvetica-Bold", 24)
        c.drawString((width - nome_width) / 2, height * 0.55, NOME_ALUNO)

        # 2. DATA
        c.setFont("Helvetica-Bold", 17)
        c.drawString(width * DATA_X_PCT, height * 0.424, DATA_CONCLUSAO)

        # 3. LOCAL
        c.setFont("Helvetica-Bold", 17)
        c.drawString(width * LOCAL_X_PCT, height * 0.424, LOCAL_CURSO)

        # 4. ÁREA DA ASSINATURA (CENTRALIZADA)
        # -------------------------------------------------
        # Define o eixo central (linha imaginária vertical onde tudo se alinha)
        center_x = width * ASSINATURA_CENTER_X_PCT
        pos_y = height * CPF_Y_PCT
        offset_nome = 14 # Distância entre nome e CPF
        
        # Preparar os textos
        txt_nome = NOME_ALUNO.upper()
        txt_cpf = f"CPF: {CPF_ALUNO}"
        
        c.setFont("Helvetica", 11)
        
        # Calcular a largura exata de cada texto
        w_nome = c.stringWidth(txt_nome, "Helvetica", 11)
        w_cpf = c.stringWidth(txt_cpf, "Helvetica", 11)
        
        # Matemática para centralizar: (Centro Desejado) - (Metade do Texto)
        start_x_nome = center_x - (w_nome / 2)
        start_x_cpf = center_x - (w_cpf / 2)

        # Desenhar
        c.drawString(start_x_nome, pos_y + offset_nome, txt_nome)
        c.drawString(start_x_cpf, pos_y, txt_cpf)
        
        print(f"Assinatura centralizada no eixo X={center_x:.1f}")
        # -------------------------------------------------

        c.save()
        packet.seek(0)
        overlay = PdfReader(packet).pages[0]
        writer.pages[0].merge_page(overlay)
        
        with open(OUTPUT_PATH, "wb") as f:
            writer.write(f)
            
        print(f"\n✅ Gerado: {OUTPUT_PATH}")
        print(f"Se precisar mover o bloco todo para esquerda/direita, mude ASSINATURA_CENTER_X_PCT (Atual: {ASSINATURA_CENTER_X_PCT})")
        
        # Retornar o caminho relativo para o frontend
        return f"/certificates/{filename}"

    except Exception as e:
        print(f"❌ Erro: {e}")
        raise

if __name__ == "__main__":
    # Executar teste da função generate_certificate_pdf
    try:
        # Dados de teste
        certificate_number = "TEST-NR06-001"
        user_name = "Maria da Silva"
        course_code = "NR06"
        course_title = "Equipamentos de Proteção Individual"
        issued_date = "17/01/2026"
        user_location = "MANAUS/AM"
        user_cpf = "123.456.789-00"
        
        result = generate_certificate_pdf(
            certificate_number=certificate_number,
            user_name=user_name,
            course_code=course_code,
            course_title=course_title,
            issued_date=issued_date,
            template_path="certificadonr06.pdf",
            user_location=user_location,
            user_cpf=user_cpf
        )
        
        print(f"✅ Certificado de teste gerado: {result}")
        print(f"Arquivo criado em: backend/public/certificates/{certificate_number}.pdf")
        
    except Exception as e:
        print(f"❌ Erro no teste: {e}")
    
    # Também executar o teste visual antigo se quiser
    # gerar_teste_corrigido()