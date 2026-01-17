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

def generate_certificate_pdf(certificate_number: str, user_name: str, course_code: str, course_title: str, issued_date: str, template_path: str = None, issuer_location: str = None, issuer_name: str = None, issuer_cpf: str = None, user_location: str = None, user_cpf: str = None) -> str:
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
        
        # Escrever local de expedição (cidade/estado) - exemplo: MANAUS/AM, BAHIA/BA
        # Usar user_location se fornecido, senão usar issuer_location, senão usar padrão
        location_text = user_location or issuer_location or Config.DEFAULT_ISSUER_LOCATION
        if location_text:
            tamanho_fonte_estado = 12
            can.setFont("Helvetica-Bold", tamanho_fonte_estado)
            # Converter para maiúsculas
            texto_estado = location_text.upper()
            estado_width = can.stringWidth(texto_estado, "Helvetica-Bold", tamanho_fonte_estado)
            # Posição X = 0.125 (12.5% da largura da página)
            pos_x_estado_final = page_width * 0.125
            can.drawString(pos_x_estado_final, page_height * 0.435, texto_estado)
        
        # Debug: verificar dados recebidos
        print(f"[CERTIFICATE PDF DEBUG] Dados recebidos:")
        print(f"  - user_name: {user_name}")
        print(f"  - user_cpf: {user_cpf}")
        print(f"  - issuer_name: {issuer_name}")
        print(f"  - issuer_cpf: {issuer_cpf}")
        
        # Escrever nome do usuário (aluno) na posição de assinatura
        # A assinatura deve ser do usuário que fez o quiz, não do issuer
        # SEMPRE usar user_name, nunca issuer_name
        final_user_name = user_name or ""
        if final_user_name:
            # Posição X = 0.809 - 0.02 (mover 2% mais para a esquerda), Y = 0.15
            pos_x_assinante = page_width * (0.809 - 0.02)
            pos_y_assinante = page_height * 0.15
            
            # Escrever o nome do usuário (sem retângulo branco)
            can.setFont("Helvetica", 12)
            can.setFillColor(black)
            can.drawString(pos_x_assinante, pos_y_assinante, final_user_name)
            print(f"[CERTIFICATE PDF] Escrevendo nome na assinatura: {final_user_name}")
        
        # Escrever CPF do usuário (aluno) na posição de CPF
        # O CPF deve ser do usuário que fez o quiz, não do issuer
        # SEMPRE usar user_cpf, nunca issuer_cpf
        final_user_cpf = user_cpf or ""
        if final_user_cpf:
            # Posição X = 0.813, Y = 0.12
            pos_x_cpf = page_width * 0.813
            pos_y_cpf = page_height * 0.12
            texto_cpf = f"CPF: {final_user_cpf}"
            
            # Desenhar retângulo branco para apagar o texto original do template
            can.setFillColorRGB(1, 1, 1)  # Branco
            can.rect(pos_x_cpf - 5, pos_y_cpf - 5, page_width * 0.18, 20, fill=1, stroke=0)
            
            # Escrever o CPF do usuário
            can.setFont("Helvetica", 12)
            can.setFillColor(black)
            can.drawString(pos_x_cpf, pos_y_cpf, texto_cpf)
            print(f"[CERTIFICATE PDF] Escrevendo CPF na assinatura: {texto_cpf}")
        else:
            print(f"[CERTIFICATE PDF WARNING] CPF do usuário não fornecido ou vazio!")
        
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
