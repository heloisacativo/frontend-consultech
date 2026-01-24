"""
Script de teste visual para ajustar posições no Certificado NR12
Execute este arquivo diretamente: python teste_visual_real.py
"""
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import black
from pypdf import PdfReader, PdfWriter
from io import BytesIO

# --- CONFIGURAÇÕES ---
TEMPLATE_PATH = "backend/certificados/certificadonr33.pdf" 
OUTPUT_PATH = "teste_visual_corrigido.pdf"

# Dados de Teste (Use um nome curto e um longo para testar se quiser)
NOME_ALUNO = "Maria da Silva" 
DATA_CONCLUSAO = "17/01/2026"
LOCAL_CURSO = "MANAUS/AM"
CPF_ALUNO = "123.456.789-00"

# --- AJUSTE ESTES VALORES AQUI PARA MOVER OS ELEMENTOS ---
DATA_X_PCT = 0.23    # Posição X da Data
LOCAL_X_PCT = 0.73   # Posição X do Local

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
        c.drawString(width * DATA_X_PCT, height * 0.482, DATA_CONCLUSAO)

        # 3. LOCAL
        c.setFont("Helvetica-Bold", 17)
        c.drawString(width * LOCAL_X_PCT, height * 0.450, LOCAL_CURSO)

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

    except Exception as e:
        print(f"❌ Erro: {e}")

if __name__ == "__main__":
    gerar_teste_corrigido()