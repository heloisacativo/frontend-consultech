from models import User, Course, Enrollment, Certificate
from database import db
from datetime import datetime, timedelta
from sqlalchemy import or_, inspect

class AnalyticsController:
    @staticmethod
    def get_overview():
        """Retorna overview geral da plataforma"""
        try:
            # Total de alunos (usuários com role 'student')
            total_students = User.query.filter_by(role='student').count()
            
            # Total de cursos
            total_courses = Course.query.count()
            
            # Total de matrículas
            total_enrollments = Enrollment.query.count()
            
            # Matrículas deste mês
            first_day_month = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
            enrollments_this_month = Enrollment.query.filter(
                Enrollment.created_at >= first_day_month
                ).count() if total_enrollments > 0 else 0
            
            # Cursos concluídos
            completed_courses = Enrollment.query.filter_by(status='completed').count()
            
            # Taxa de conclusão
            completion_rate = (completed_courses / total_enrollments * 100) if total_enrollments > 0 else 0
            
            # Cursos em andamento - verificar ambos os formatos de status
            in_progress_courses = Enrollment.query.filter(
                or_(
                    Enrollment.status == 'in_progress',
                    Enrollment.status == 'in-progress',
                    Enrollment.status == 'quiz-pending'
                )
            ).count()
            
            return {
                'total_students': total_students,
                'total_courses': total_courses,
                'total_enrollments': total_enrollments,
                'enrollments_this_month': enrollments_this_month,
                'completed_courses': completed_courses,
                'completion_rate': round(completion_rate, 1),
                'in_progress_courses': in_progress_courses
            }
        except Exception as e:
            import traceback
            print(f"Erro em get_overview: {traceback.format_exc()}")
            raise
    
    @staticmethod
    def get_courses_analytics():
        """Retorna analytics detalhados dos cursos"""
        try:
            # Verificar se a tabela certificate_templates existe antes de fazer queries
            inspector = inspect(db.engine)
            has_certificate_templates = inspector.has_table('certificate_templates')
            
            # Usar query sem carregar relacionamentos automaticamente
            courses = db.session.query(Course).all()
            result = []
            
            for course in courses:
                try:
                    enrollments = Enrollment.query.filter_by(course_id=course.id).all()
                    
                    # Contar por status (verificar ambos os formatos)
                    completed_count = sum(1 for e in enrollments if e.status == 'completed')
                    in_progress_count = sum(1 for e in enrollments if e.status in ['in_progress', 'in-progress', 'quiz-pending'])
                    not_started_count = sum(1 for e in enrollments if e.status not in ['completed', 'in_progress', 'in-progress', 'quiz-pending'])
                    
                    # Contar certificados
                    certificates_count = Certificate.query.filter_by(course_id=course.id).count()
                    
                    # Usar to_dict com tratamento de erro
                    try:
                        course_dict = course.to_dict(include_counts=True)
                    except Exception as e:
                        # Se to_dict falhar, criar dict manualmente
                        import traceback
                        print(f"Erro ao chamar to_dict para curso {course.id}: {traceback.format_exc()}")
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
                    
                    course_dict['completed_count'] = completed_count
                    course_dict['in_progress_count'] = in_progress_count
                    course_dict['not_started_count'] = not_started_count
                    course_dict['certificates_count'] = certificates_count
                    
                    result.append(course_dict)
                except Exception as e:
                    # Se houver erro ao processar um curso específico, logar e continuar
                    import traceback
                    print(f"Erro ao processar curso {course.id}: {traceback.format_exc()}")
                    # Adicionar dados básicos mesmo com erro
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
                            'completed_count': 0,
                            'in_progress_count': 0,
                            'not_started_count': 0,
                            'certificates_count': 0,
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
            print(f"Erro em get_courses_analytics: {traceback.format_exc()}")
            raise
    
    @staticmethod
    def get_students_analytics():
        """Retorna analytics dos alunos"""
        students = User.query.filter_by(role='student').all()
        result = []
        
        for student in students:
            enrollments = Enrollment.query.filter_by(user_id=student.id).all()
            
            total_courses = len(enrollments)
            completed_courses = sum(1 for e in enrollments if e.status == 'completed')
            in_progress_courses = sum(1 for e in enrollments if e.status == 'in_progress')
            
            # Calcular progresso médio
            avg_progress = sum(e.progress for e in enrollments) / len(enrollments) if enrollments else 0
            
            # Contar certificados
            certificates_count = Certificate.query.filter_by(user_id=student.id).count()
            
            result.append({
                'id': student.id,
                'name': student.name,
                'email': student.email,
                'company': student.company,
                'total_courses': total_courses,
                'completed_courses': completed_courses,
                'in_progress_courses': in_progress_courses,
                'avg_progress': round(avg_progress, 1),
                'certificates_count': certificates_count,
                'created_at': student.created_at.isoformat() if student.created_at else None
            })
        
        return result
    
    @staticmethod
    def get_enrollments_timeline():
        """Retorna timeline de matrículas por mês"""
        # Últimos 12 meses
        result = []
        for i in range(11, -1, -1):
            month_start = (datetime.utcnow() - timedelta(days=30*i)).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
            month_end = (month_start + timedelta(days=32)).replace(day=1) - timedelta(days=1)
            
            count = Enrollment.query.filter(
                Enrollment.created_at >= month_start,
                Enrollment.created_at <= month_end
            ).count()
            
            result.append({
                'month': month_start.strftime('%Y-%m'),
                'count': count
            })
        
        return result
    
    @staticmethod
    def get_course_completion():
        """Retorna dados de conclusão por curso"""
        courses = Course.query.all()
        result = []
        
        for course in courses:
            enrollments = Enrollment.query.filter_by(course_id=course.id).all()
            total = len(enrollments)
            completed = sum(1 for e in enrollments if e.status == 'completed')
            
            result.append({
                'course_id': course.id,
                'course_code': course.code,
                'course_title': course.title,
                'total': total,
                'completed': completed,
                'completion_rate': round((completed / total * 100) if total > 0 else 0, 1)
            })
        
        return result
    
    @staticmethod
    def get_student_details(student_id):
        """Retorna detalhes de um aluno específico"""
        student = User.query.get(student_id)
        if not student:
            return None
        
        enrollments = Enrollment.query.filter_by(user_id=student_id).all()
        courses_data = []
        
        for enrollment in enrollments:
            course = Course.query.get(enrollment.course_id)
            if course:
                courses_data.append({
                    'course_id': course.id,
                    'course_code': course.code,
                    'course_title': course.title,
                    'progress': enrollment.progress,
                    'status': enrollment.status.replace('_', '-') if enrollment.status else 'not-started',
                    'enrolled_at': enrollment.created_at.isoformat() if enrollment.created_at else None,
                    'completed_at': enrollment.completed_at.isoformat() if enrollment.completed_at else None
                })
        
        certificates = Certificate.query.filter_by(user_id=student_id).all()
        certificates_data = [cert.to_dict(include_relations=True) for cert in certificates]
        
        return {
            'student': student.to_dict(),
            'courses': courses_data,
            'certificates': certificates_data,
            'total_courses': len(courses_data),
            'completed_courses': sum(1 for c in courses_data if c['status'] == 'completed'),
            'total_certificates': len(certificates_data)
        }
