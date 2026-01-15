from flask import Blueprint, request, jsonify
from controllers import CertificateTemplateController

certificate_template_bp = Blueprint('certificate_templates', __name__)

@certificate_template_bp.route('/certificate-templates', methods=['GET'])
def get_certificate_templates():
    """Lista todos os templates de certificado"""
    try:
        active_only = request.args.get('active_only', 'true').lower() == 'true'
        templates = CertificateTemplateController.get_all(active_only=active_only)
        return jsonify(templates), 200
    except Exception as e:
        import traceback
        print(f"Erro ao listar templates: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@certificate_template_bp.route('/certificate-templates/<int:template_id>', methods=['GET'])
def get_certificate_template(template_id):
    """Busca um template por ID"""
    try:
        template = CertificateTemplateController.get_by_id(template_id)
        if not template:
            return jsonify({'error': 'Template não encontrado'}), 404
        return jsonify(template), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@certificate_template_bp.route('/certificate-templates', methods=['POST'])
def create_certificate_template():
    """Cria um novo template de certificado"""
    try:
        data = request.get_json()
        result = CertificateTemplateController.create(data)
        return jsonify(result), 201
    except Exception as e:
        import traceback
        print(f"Erro ao criar template: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@certificate_template_bp.route('/certificate-templates/<int:template_id>', methods=['PUT'])
def update_certificate_template(template_id):
    """Atualiza um template"""
    try:
        data = request.get_json()
        result = CertificateTemplateController.update(template_id, data)
        if not result:
            return jsonify({'error': 'Template não encontrado'}), 404
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@certificate_template_bp.route('/certificate-templates/<int:template_id>', methods=['DELETE'])
def delete_certificate_template(template_id):
    """Deleta um template"""
    try:
        result = CertificateTemplateController.delete(template_id)
        if not result:
            return jsonify({'error': 'Template não encontrado'}), 404
        return jsonify({'success': True}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
