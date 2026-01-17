from flask import Blueprint, request, jsonify
from controllers import CertificateController

certificate_bp = Blueprint('certificates', __name__)

@certificate_bp.route('/certificates', methods=['GET'])
def get_certificates():
    """Lista todos os certificados"""
    try:
        user_id = request.args.get('userId', type=int)
        certificates = CertificateController.get_all(user_id=user_id)
        return jsonify(certificates), 200
    except Exception as e:
        import traceback
        print(f"Erro ao listar certificados: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@certificate_bp.route('/certificates', methods=['POST'])
def generate_certificate():
    """Gera um novo certificado"""
    try:
        data = request.get_json()
        result = CertificateController.generate(
            data['user_id'], 
            data['course_id'],
            issuer_location=data.get('issuer_location'),
            issuer_name=data.get('issuer_name'),
            issuer_cpf=data.get('issuer_cpf'),
            user_location=data.get('user_location')
        )
        return jsonify(result), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        import traceback
        print(f"Erro ao gerar certificado: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@certificate_bp.route('/certificates/<int:certificate_id>/generate-pdf', methods=['POST'])
def generate_certificate_pdf_endpoint(certificate_id):
    """Gera o PDF de um certificado existente"""
    try:
        result = CertificateController.generate_pdf_for_existing(certificate_id)
        if not result:
            return jsonify({'error': 'Certificado não encontrado'}), 404
        return jsonify(result), 200
    except Exception as e:
        import traceback
        print(f"Erro ao gerar PDF do certificado: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@certificate_bp.route('/certificates/<int:certificate_id>', methods=['GET'])
def get_certificate(certificate_id):
    """Busca um certificado específico por ID"""
    try:
        certificate = CertificateController.get_by_id(certificate_id)
        if not certificate:
            return jsonify({'error': 'Certificado não encontrado'}), 404
        return jsonify(certificate), 200
    except Exception as e:
        import traceback
        print(f"Erro ao buscar certificado: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500
