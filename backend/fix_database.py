"""
Script para corrigir o banco de dados - adiciona coluna created_at na tabela video_progress
Execute este script uma vez para atualizar o banco de dados
"""
import sqlite3
from pathlib import Path

# Caminho do banco de dados
BASE_DIR = Path(__file__).parent.parent
db_path = BASE_DIR / "database.sqlite"

if not db_path.exists():
    print(f"Banco de dados não encontrado em {db_path}")
    exit(1)

print(f"Conectando ao banco de dados: {db_path}")

conn = sqlite3.connect(str(db_path))
cursor = conn.cursor()

try:
    # Verificar se a coluna já existe
    cursor.execute("PRAGMA table_info(video_progress)")
    columns = [row[1] for row in cursor.fetchall()]
    
    if 'created_at' not in columns:
        print("Adicionando coluna created_at à tabela video_progress...")
        # SQLite não permite DEFAULT CURRENT_TIMESTAMP ao adicionar coluna
        # Adicionar sem default primeiro
        cursor.execute("""
            ALTER TABLE video_progress 
            ADD COLUMN created_at DATETIME
        """)
        # Atualizar valores existentes
        cursor.execute("""
            UPDATE video_progress 
            SET created_at = CURRENT_TIMESTAMP 
            WHERE created_at IS NULL
        """)
        conn.commit()
        print("✓ Coluna created_at adicionada com sucesso!")
    else:
        print("✓ Coluna created_at já existe na tabela video_progress.")
    
    # Verificar se a coluna current_video_id tem ondelete SET NULL
    cursor.execute("PRAGMA foreign_key_list(enrollments)")
    fks = cursor.fetchall()
    
    # Verificar se precisa atualizar a foreign key
    print("\nVerificando foreign keys...")
    for fk in fks:
        print(f"  FK: {fk}")
    
    print("\n✓ Banco de dados atualizado com sucesso!")
    
except Exception as e:
    print(f"✗ Erro ao atualizar banco de dados: {e}")
    conn.rollback()
    import traceback
    traceback.print_exc()
finally:
    conn.close()
