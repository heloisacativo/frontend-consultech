from models import Video, Course
from database import db
from config import Config
from pathlib import Path
import uuid
import os

class VideoController:
    @staticmethod
    def get_by_course(course_id):
        """Lista todos os vídeos de um curso"""
        videos = Video.query.filter_by(course_id=course_id).order_by(Video.order_index).all()
        return [video.to_dict() for video in videos]
    
    @staticmethod
    def get_by_id(video_id):
        """Busca um vídeo por ID"""
        video = Video.query.get(video_id)
        if not video:
            return None
        return video.to_dict()
    
    @staticmethod
    def create(course_id, title, description, order_index, video_url):
        """Cria um novo vídeo"""
        # Verificar se o curso existe
        course = Course.query.get(course_id)
        if not course:
            raise ValueError("Curso não encontrado")
        
        video = Video(
            course_id=course_id,
            title=title,
            description=description,
            order_index=order_index,
            video_url=video_url
        )
        
        db.session.add(video)
        db.session.commit()
        return video.to_dict()
    
    @staticmethod
    def upload_file(file, course_id, title, description, order_index):
        """Faz upload de um arquivo de vídeo"""
        # Validar extensão
        file_ext = Path(file.filename).suffix.lower()
        if file_ext not in Config.ALLOWED_VIDEO_EXTENSIONS:
            raise ValueError(f"Formato de arquivo não suportado. Use: {', '.join(Config.ALLOWED_VIDEO_EXTENSIONS)}")
        
        # Gerar nome único
        unique_name = f"{uuid.uuid4()}{file_ext}"
        file_path = Config.VIDEOS_DIR / unique_name
        
        # Salvar arquivo
        try:
            file.save(str(file_path))
        except Exception as e:
            raise ValueError(f"Erro ao salvar arquivo: {str(e)}")
        
        video_url = f"/videos/{unique_name}"
        
        # Criar registro no banco
        return VideoController.create(course_id, title, description, order_index, video_url)
    
    @staticmethod
    def delete(video_id):
        """Deleta um vídeo e seu arquivo"""
        video = Video.query.get(video_id)
        if not video:
            return False
        
        # Deletar arquivo
        if video.video_url:
            video_filename = video.video_url.split("/")[-1]
            video_path = Config.VIDEOS_DIR / video_filename
            if video_path.exists():
                try:
                    os.remove(str(video_path))
                except:
                    pass
        
        db.session.delete(video)
        db.session.commit()
        return True
