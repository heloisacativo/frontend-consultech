from models import Course
from database import db

class CourseController:
    @staticmethod
    def get_all():
        """Lista todos os cursos com contagens"""
        try:
            courses = Course.query.all()
            result = []
            for course in courses:
                try:
                    course_dict = course.to_dict(include_counts=True)
                    result.append(course_dict)
                except Exception as e:
                    # Se to_dict falhar, criar dict manualmente
                    import traceback
                    print(f"Erro ao chamar to_dict para curso {course.id}: {traceback.format_exc()}")
                    try:
                        course_dict = {
                            'id': course.id,
                            'code': course.code,
                            'title': course.title,
                            'description': getattr(course, 'description', None),
                            'author': course.author,
                            'status': course.status,
                            'image_url': getattr(course, 'image_url', None),
                            'certificate_template_id': getattr(course, 'certificate_template_id', None),
                            'created_at': course.created_at.isoformat() if course.created_at else None,
                            'updated_at': course.updated_at.isoformat() if course.updated_at else None,
                            'video_count': 0,
                            'student_count': 0
                        }
                        result.append(course_dict)
                    except Exception as e2:
                        import traceback
                        print(f"Erro ao criar dict básico para curso {course.id}: {traceback.format_exc()}")
                        pass
            return result
        except Exception as e:
            import traceback
            print(f"Erro em get_all: {traceback.format_exc()}")
            raise
    
    @staticmethod
    def get_by_id(course_id):
        """Busca um curso por ID"""
        course = Course.query.get(course_id)
        if not course:
            return None
        return course.to_dict()
    
    @staticmethod
    def create(data):
        """Cria um novo curso"""
        course = Course(
            code=data['code'],
            title=data['title'],
            description=data.get('description'),
            author=data['author'],
            status=data.get('status', 'draft'),
            image_url=data.get('image_url'),
            certificate_template_id=data.get('certificate_template_id')
        )
        
        db.session.add(course)
        db.session.commit()
        return course.to_dict()
    
    @staticmethod
    def update(course_id, data):
        """Atualiza um curso"""
        course = Course.query.get(course_id)
        if not course:
            return None
        
        if 'code' in data:
            course.code = data['code']
        if 'title' in data:
            course.title = data['title']
        if 'description' in data:
            course.description = data['description']
        if 'author' in data:
            course.author = data['author']
        if 'status' in data:
            course.status = data['status']
        if 'image_url' in data:
            course.image_url = data['image_url']
        if 'certificate_template_id' in data:
            course.certificate_template_id = data.get('certificate_template_id')
        
        db.session.commit()
        return course.to_dict()
    
    @staticmethod
    def delete(course_id):
        """Deleta um curso e seus recursos associados"""
        from models import Video, Enrollment
        from config import Config
        import os
        
        course = Course.query.get(course_id)
        if not course:
            return False
        
        try:
            # Primeiro, limpar current_video_id dos enrollments que referenciam vídeos deste curso
            # Isso é necessário porque a foreign key antiga pode não ter ondelete='SET NULL'
            enrollments = Enrollment.query.filter_by(course_id=course_id).all()
            for enrollment in enrollments:
                if enrollment.current_video_id:
                    # Verificar se o vídeo pertence a este curso
                    video = Video.query.get(enrollment.current_video_id)
                    if video and video.course_id == course_id:
                        enrollment.current_video_id = None
            
            # Também limpar video_progress que pode estar causando problemas
            from models import VideoProgress
            videos_ids = [v.id for v in course.videos]
            if videos_ids:
                VideoProgress.query.filter(VideoProgress.video_id.in_(videos_ids)).delete(synchronize_session=False)
            
            db.session.commit()
            
            # Carregar relacionamentos antes de deletar
            videos_list = list(course.videos)
            
            # Deletar arquivos de vídeo associados
            for video in videos_list:
                if video.video_url:
                    try:
                        video_filename = video.video_url.split("/")[-1]
                        video_path = Config.VIDEOS_DIR / video_filename
                        if video_path.exists():
                            os.remove(str(video_path))
                    except Exception as e:
                        print(f"Erro ao deletar arquivo de vídeo {video.video_url}: {e}")
                        # Continua mesmo se não conseguir deletar o arquivo
            
            # Deletar o curso (cascade vai deletar vídeos, quizzes, enrollments, etc)
            # O cascade='all, delete-orphan' nos relacionamentos garante que tudo seja deletado
            db.session.delete(course)
            db.session.commit()
            return True
        except Exception as e:
            db.session.rollback()
            import traceback
            print(f"Erro ao deletar curso: {traceback.format_exc()}")
            raise e
