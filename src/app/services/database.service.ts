import { Injectable } from '@angular/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';

// Definición de la interfaz para mayor claridad y seguridad de tipos
export interface Task {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: 'pendiente' | 'completada';
}

@Injectable({
  providedIn: 'root'
})
export class ServiceDatabase {
  private sqliteConnection: SQLiteConnection = new SQLiteConnection(CapacitorSQLite);
  private db!: SQLiteDBConnection;
  private dbName: string = 'todoDB';
  // Bandera para asegurar que la DB esté lista antes de operar
  private isDBReady: boolean = false; 

  /**
   * Inicializa la conexión a la base de datos y crea la tabla si no existe.
   * ESTA FUNCIÓN DEBE SER LLAMADA EN app.component.ts al iniciar la aplicación.
   */
  async initDB(): Promise<void> {
    try {
      // 1. Crear o abrir la conexión
      this.db = await this.sqliteConnection.createConnection(
        this.dbName,
        false, // readonly
        'no-encryption',
        1, // version
        false // inMode
      );

      // 2. Abrir la base de datos
      await this.db.open();

      // 3. Crear la tabla 'tasks' si no existe
      const query = `
        CREATE TABLE IF NOT EXISTS tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          category TEXT,
          priority TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pendiente'
        );`;

      await this.db.execute(query);
      this.isDBReady = true; // <--- ¡La DB está lista!
      console.log('✅ Database and table initialized successfully.');

    } catch (error) {
      this.isDBReady = false;
      console.error('❌ Error initializing database:', error);
      throw error;
    }
  }

  /**
   * Revisa si la base de datos ha sido inicializada.
   */
  private checkDBReady(): boolean {
    if (!this.isDBReady) {
        console.error('🔴 Database not ready. Please ensure initDB() was called and successful.');
        return false;
    }
    return true;
  }

  // ------------------------------------------------------------------
  // METODOS DE OPERACIÓN (CRUD)
  // ------------------------------------------------------------------

  /**
   * Requerimiento 1: Añadir Tarea.
   */
  async addTask(title: string, description: string, category: string, priority: string): Promise<void> {
    if (!this.checkDBReady()) return;

    try {
        const stmt = 'INSERT INTO tasks(title, description, category, priority, status) VALUES(?, ?, ?, ?, ?)';
        // Por defecto, el estado es 'pendiente'
        const res = await this.db.run(stmt, [title, description, category, priority, 'pendiente']);
        
        // MANEJO SEGURO DEL ID para evitar el error 'cannot read property of undefined'
        const lastId = (res as any)?.changes?.lastId ?? null;
        
        if (lastId !== null && lastId !== undefined) {
          console.log(`✔️ Tarea añadida con ID: ${lastId}`);
        } else {
          // Esto puede ocurrir si la inserción fue exitosa pero el plugin no devuelve el ID.
          console.log('✔️ Tarea añadida (ID no disponible, verifique la tabla).'); 
        }
    } catch (error) {
        // 🚨 SI FALLA, ESTE console.error MOSTRARÁ LA CAUSA REAL DEL ERROR SQL.
        console.error('❌ Error al añadir tarea (revisar error):', error);
        throw error;
    }
  }

  /**
   * Requerimiento 2: Listar todas las tareas.
   */
  async getTasks(): Promise<Task[]> { 
    if (!this.checkDBReady()) return [];

    try {
        const res = await this.db.query('SELECT * FROM tasks ORDER BY id DESC');
        // Aseguramos que el retorno sea un array de tipo Task
        return (res.values as Task[]) ?? [];
    } catch (error) {
        console.error('❌ Error al obtener tareas:', error);
        return [];
    }
  }
  
  /**
   * Nuevo método para filtrar tareas por categoría o prioridad.
   */
  async getFilteredTasks(filterType: 'category' | 'priority', value: string): Promise<Task[]> {
    if (!this.checkDBReady()) return [];

    if (!value) {
      return this.getTasks();
    }
    
    try {
        // Usamos template string y el signo ? para seguridad
        const query = `SELECT * FROM tasks WHERE ${filterType} = ?`;
        const res = await this.db.query(query, [value]);
        return (res.values as Task[]) ?? [];
    } catch (error) {
        console.error('❌ Error al filtrar tareas:', error);
        return [];
    }
  }

  /**
   * Requerimiento 3: Actualizar Tarea (Actualiza campos principales).
   */
  async updateTask(id: number, title: string, description: string, category: string, priority: string): Promise<void> {
    if (!this.checkDBReady()) return;

    try {
        const stmt = 'UPDATE tasks SET title=?, description=?, category=?, priority=? WHERE id=?';
        await this.db.run(stmt, [title, description, category, priority, id]);
        console.log(`✔️ Tarea con ID ${id} actualizada.`);
    } catch (error) {
        console.error('❌ Error al actualizar tarea:', error);
        throw error;
    }
  }

  /**
   * Requerimiento 4: Marcar Tarea como Completada (Actualiza solo el estado).
   */
  async updateTaskStatus(id: number, status: 'pendiente' | 'completada'): Promise<void> {
    if (!this.checkDBReady()) return;

    try {
        const stmt = 'UPDATE tasks SET status=? WHERE id=?';
        await this.db.run(stmt, [status, id]);
        console.log(`✔️ Estado de tarea con ID ${id} actualizado a ${status}.`);
    } catch (error) {
        console.error('❌ Error al actualizar estado:', error);
        throw error;
    }
  }
  
  /**
   * Requerimiento 5: Eliminar Tarea.
   */
  async deleteTask(id: number): Promise<void> {
    if (!this.checkDBReady()) return;

    try {
        const stmt = 'DELETE FROM tasks WHERE id=?';
        await this.db.run(stmt, [id]);
        console.log(`✔️ Tarea con ID ${id} eliminada.`);
    } catch (error) {
        console.error('❌ Error al eliminar tarea:', error);
        throw error;
    }
  }
}