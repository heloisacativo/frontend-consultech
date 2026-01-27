import os
from pathlib import Path
from dotenv import load_dotenv

# Carregar variáveis de ambiente
BASE_DIR = Path(__file__).parent.parent
env_path = BASE_DIR / ".env"
load_dotenv(dotenv_path=env_path)

class Config:
    """Configuração base da aplicação"""
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key-change-in-production")
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR}/database.sqlite")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # CORS
    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:8080, http://localhost:8081").split(",")
    
    # Diretórios
    BASE_DIR = BASE_DIR
    VIDEOS_DIR = BASE_DIR / "public" / "videos"
    CERTIFICATES_DIR = BASE_DIR / "public" / "certificates"
    COURSE_IMAGES_DIR = BASE_DIR / "public" / "course-images"
    
    # Criar diretórios se não existirem
    VIDEOS_DIR.mkdir(parents=True, exist_ok=True)
    CERTIFICATES_DIR.mkdir(parents=True, exist_ok=True)
    COURSE_IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    
    # Upload
    MAX_CONTENT_LENGTH = 500 * 1024 * 1024  # 500MB
    ALLOWED_VIDEO_EXTENSIONS = {'.mp4', '.webm', '.ogg', '.mov', '.avi'}
    ALLOWED_IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.gif', '.webp'}
    
    # Configurações padrão de certificado
    DEFAULT_ISSUER_NAME = os.getenv("DEFAULT_ISSUER_NAME", "PEDRO LUCAS ARAÚJO GUTERRES")
    DEFAULT_ISSUER_CPF = os.getenv("DEFAULT_ISSUER_CPF", "705.605.372-63")
    DEFAULT_ISSUER_LOCATION = os.getenv("DEFAULT_ISSUER_LOCATION", "MANAUS/AM")