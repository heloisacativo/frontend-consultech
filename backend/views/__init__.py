from flask import Blueprint

def register_blueprints(app):
    """Registra todos os blueprints"""
    from .user_routes import user_bp
    from .auth_routes import auth_bp
    from .course_routes import course_bp
    from .video_routes import video_bp
    from .quiz_routes import quiz_bp
    from .enrollment_routes import enrollment_bp
    from .certificate_routes import certificate_bp
    from .certificate_template_routes import certificate_template_bp
    from .analytics_routes import analytics_bp
    
    app.register_blueprint(user_bp, url_prefix='/api')
    app.register_blueprint(auth_bp, url_prefix='/api')
    app.register_blueprint(course_bp, url_prefix='/api')
    app.register_blueprint(video_bp, url_prefix='/api')
    app.register_blueprint(quiz_bp, url_prefix='/api')
    app.register_blueprint(enrollment_bp, url_prefix='/api')
    app.register_blueprint(certificate_bp, url_prefix='/api')
    app.register_blueprint(certificate_template_bp, url_prefix='/api')
    app.register_blueprint(analytics_bp, url_prefix='/api')
