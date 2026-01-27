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
    Aplica as coordenadas calibradas visualmente (Teste NR12/NR33).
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
        template_path_obj = Config.BASE_DIR / "backend" / "certificados" / "certificadonr33.pdf"
    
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
        # 3. DATA E LOCAL (COORDENADAS CALIBRADAS)
        # ---------------------------------------------------------
        # Configurações extraídas do teste visual
        DATA_X_PCT = 0.26
        DATA_Y_PCT = 0.482
        
        LOCAL_X_PCT = 0.65
        LOCAL_Y_PCT = 0.450
        
        # A) Data
        if issued_date:
            can.setFont("Helvetica-Bold", 17)
            can.drawString(page_width * DATA_X_PCT, page_height * DATA_Y_PCT, issued_date)
            
        # B) Local
        location_text = user_location or issuer_location or Config.DEFAULT_ISSUER_LOCATION
        if location_text:
            can.setFont("Helvetica-Bold", 17)
            can.drawString(page_width * LOCAL_X_PCT, page_height * LOCAL_Y_PCT, location_text.upper())
            
        # ---------------------------------------------------------
        # 4. ASSINATURA (CENTRALIZADA NO EIXO)
        # ---------------------------------------------------------
        ASSINATURA_CENTER_X_PCT = 0.80  # Eixo central da assinatura
        ASSINATURA_Y_PCT = 0.155        # Altura base do CPF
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

# --- TESTE VISUAL PARA NR33 ---
if __name__ == "__main__":
    try:
        # Dados de teste
        certificate_number = "TEST-NR33-001"
        user_name = "João Silva Santos"
        course_code = "NR33"
        course_title = "Trabalho em Altura"
        issued_date = "23/01/2026"
        user_location = "MANAUS/AM"
        user_cpf = "123.456.789-00"
        
        result = generate_certificate_pdf(
            certificate_number=certificate_number,
            user_name=user_name,
            course_code=course_code,
            course_title=course_title,
            issued_date=issued_date,
            template_path="certificadonr33.pdf",
            user_location=user_location,
            user_cpf=user_cpf
        )
        
        print(f"✅ Certificado de teste gerado: {result}")
        print(f"Arquivo criado em: backend/public/certificates/{certificate_number}.pdf")
        
    except Exception as e:
        print(f"❌ Erro no teste: {e}")

# --- CONFIGURAÇÕES ANTIGAS (MANTIDAS PARA REFERÊNCIA) ---
TEMPLATE_PATH = "backend/certificados/certificadonr33.pdf" 
OUTPUT_PATH = "teste_visual_nr33.pdf"

# Dados de Teste (Use um nome curto e um longo para testar se quiser)
NOME_ALUNO = "João Silva Santos" 
DATA_CONCLUSAO = "23/01/2026"
LOCAL_CURSO = "MANAUS/AM"
CPF_ALUNO = "123.456.789-00"

# --- AJUSTE ESTES VALORES AQUI PARA MOVER OS ELEMENTOS ---
DATA_X_PCT = 0.26    # Posição X da Data (0.0 = esquerda, 1.0 = direita)
DATA_Y_PCT = 0.482   # Posição Y da Data (0.0 = baixo, 1.0 = cima)
LOCAL_X_PCT = 0.65   # Posição X do Local
LOCAL_Y_PCT = 0.450  # Posição Y do Local

# --- CONFIGURAÇÃO DA ASSINATURA ---
# IMPORTANTE: Agora este valor representa o CENTRO da assinatura, não o início.
# 0.80 costuma ser um bom centro para assinatura no canto direito.
ASSINATURA_CENTER_X_PCT = 0.80
CPF_Y_PCT = 0.155    
OFFSET_NOME = 14  # Distância entre nome e CPF
# ---------------------------------------------------------

def gerar_teste_visual_nr33():
    try:
        reader = PdfReader(TEMPLATE_PATH)
        writer = PdfWriter()
        
        # Add all pages from the template
        for page in reader.pages:
            writer.add_page(page)
        
        # Get dimensions from the first page
        first_page = writer.pages[0]
        width = float(first_page.mediabox.width)
        height = float(first_page.mediabox.height)
        
        print(f"Dimensões do PDF: {width:.1f} x {height:.1f}")

        packet = BytesIO()
        c = canvas.Canvas(packet, pagesize=(width, height))
        c.setFillColor(black)
        
        # 1. NOME GRANDE NO CENTRO (Título)
        c.setFont("Helvetica-Bold", 24)
        nome_width = c.stringWidth(NOME_ALUNO, "Helvetica-Bold", 24)
        c.drawString((width - nome_width) / 2, height * 0.55, NOME_ALUNO)

        # 2. DATA
        c.setFont("Helvetica-Bold", 17)
        c.drawString(width * DATA_X_PCT, height * DATA_Y_PCT, DATA_CONCLUSAO)

        # 3. LOCAL
        c.setFont("Helvetica-Bold", 17)
        c.drawString(width * LOCAL_X_PCT, height * LOCAL_Y_PCT, LOCAL_CURSO)

        # 4. ÁREA DA ASSINATURA (CENTRALIZADA)
        # -------------------------------------------------
        # Define o eixo central (linha imaginária vertical onde tudo se alinha)
        center_x = width * ASSINATURA_CENTER_X_PCT
        pos_y = height * CPF_Y_PCT
        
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
        c.drawString(start_x_nome, pos_y + OFFSET_NOME, txt_nome)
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
        print(f"Se precisar mover para cima/baixo, mude CPF_Y_PCT (Atual: {CPF_Y_PCT})")

    except Exception as e:
        print(f"❌ Erro: {e}")

if __name__ == "__main__":
    # Executar teste da função generate_certificate_pdf
    try:
        # Dados de teste
        certificate_number = "TEST-NR33-001"
        user_name = "João Silva Santos"
        course_code = "NR33"
        course_title = "Trabalho em Altura"
        issued_date = "23/01/2026"
        user_location = "MANAUS/AM"
        user_cpf = "123.456.789-00"
        
        result = generate_certificate_pdf(
            certificate_number=certificate_number,
            user_name=user_name,
            course_code=course_code,
            course_title=course_title,
            issued_date=issued_date,
            template_path="certificadonr33.pdf",
            user_location=user_location,
            user_cpf=user_cpf
        )
        
        print(f"✅ Certificado de teste gerado: {result}")
        print(f"Arquivo criado em: backend/public/certificates/{certificate_number}.pdf")
        
    except Exception as e:
        print(f"❌ Erro no teste: {e}")
    
    # Também executar o teste visual antigo se quiser
    # gerar_teste_visual_nr33()