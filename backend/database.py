from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import event
from sqlalchemy.engine import Engine
import sqlite3

db = SQLAlchemy()

@event.listens_for(Engine, "connect")
def set_sqlite_pragma(dbapi_conn, connection_record):
    """Habilita foreign keys no SQLite"""
    if isinstance(dbapi_conn, sqlite3.Connection):
        cursor = dbapi_conn.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

def init_db(app):
    """Inicializa o banco de dados"""
    db.init_app(app)
    
    with app.app_context():
        # Importar todos os modelos para que sejam registrados
        from models import User, Course, Video, Quiz, Enrollment, VideoProgress, QuizAttempt, Certificate
        
        # Criar todas as tabelas
        db.create_all()
        
        # Criar usuário admin padrão se não existir
        admin = User.query.filter_by(email="admin@consultech.com").first()
        if not admin:
            admin = User(
                name="Administrador",
                email="admin@consultech.com",
                password="admin123",
                role="admin"
            )
            db.session.add(admin)
            db.session.commit()
