import { Component, OnInit } from '@angular/core';
// Importamos ServiceDatabase. Si definiste la interfaz Task en el servicio,
// también deberías importarla desde allí para mayor consistencia de tipos.
import { ServiceDatabase } from '../services/database.service';

// Interfaz para la Tarea (Task)
interface Task {
  id: number | null;
  title: string;
  description: string;
  category: string;
  priority: 'baja' | 'media' | 'alta';
  status: 'pendiente' | 'completada';
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  
  // Definiciones estáticas para Categoría y Prioridad (usados en HTML)
  public categories = ['Trabajo', 'Estudios', 'Hogar', 'Personal', 'Otro'];
  public priorities: Task['priority'][] = ['baja', 'media', 'alta'];

  // CORREGIDO: Renombramos 'people' a 'tasks' para reflejar el contenido.
  tasks: Task[] = []; 
  
  // CORREGIDO: Renombramos 'person' a 'task' para reflejar el contenido.
  task: Task = {
    id: null,
    title: "",
    description: "",
    category: this.categories[0], // Valor por defecto
    priority: 'media',            // Valor por defecto
    status: 'pendiente'
  };
  
  isEditing: boolean = false;
  
  // Variables para Filtrado (Requerimiento 2)
  filterCategory: string = '';
  filterPriority: string = '';


  constructor(private dbService: ServiceDatabase) { }

  async ngOnInit() {
    // Es buena práctica inicializar la DB primero
    await this.dbService.initDB();
    this.loadTasks(); // CAMBIO: Llamamos al nuevo nombre del método
  }

  // CORREGIDO: Renombramos 'loadPeople' a 'loadTasks'
  async loadTasks() {
    let fetchedTasks: Task[] = [];
    
    // CORREGIDO: Usamos dbService.getTasks() en lugar de getPeople()
    if (this.filterCategory) {
      fetchedTasks = await this.dbService.getFilteredTasks('category', this.filterCategory) as Task[];
    } else if (this.filterPriority) {
      fetchedTasks = await this.dbService.getFilteredTasks('priority', this.filterPriority) as Task[];
    } else {
      fetchedTasks = await this.dbService.getTasks() as Task[]; 
    }
    
    // Opcional: ordenar las tareas para que las pendientes vayan primero
    this.tasks = fetchedTasks.sort((a, b) => {
      // Ordenar por estado
      if (a.status === 'pendiente' && b.status === 'completada') return -1;
      if (a.status === 'completada' && b.status === 'pendiente') return 1;
      // Ordenar por prioridad si el estado es el mismo
      const priorityOrder = { 'alta': 3, 'media': 2, 'baja': 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }
  
  // CORREGIDO: Renombramos 'savePerson' a 'saveTask' y usamos 'this.task'
  async saveTask() {
    // Validar título antes de guardar
    if (!this.task.title) {
      console.error("El título de la tarea es obligatorio.");
      return; 
    }
    
    if (this.isEditing && this.task.id !== null) {
      // Requerimiento 3: Actualizar tarea
      // CORREGIDO: Llamamos a dbService.updateTask() en lugar de updatePerson()
      await this.dbService.updateTask(
        this.task.id, 
        this.task.title, 
        this.task.description, 
        this.task.category, 
        this.task.priority
      );
      this.isEditing = false;
    } else {
      // Requerimiento 1: Agregar tarea
      // CORREGIDO: Llamamos a dbService.addTask() en lugar de addPerson()
      await this.dbService.addTask(
        this.task.title, 
        this.task.description, 
        this.task.category, 
        this.task.priority
      );
    }
    
    // Limpiar campos después de guardar/actualizar
    this.resetForm();
    this.loadTasks(); // CAMBIO: Llamamos a loadTasks
  }
  
  // Nueva función para reiniciar el formulario
  resetForm() {
    this.task = {
      id: null,
      title: "",
      description: "",
      category: this.categories[0],
      priority: 'media',
      status: 'pendiente'
    };
    this.isEditing = false;
  }
  
  // CORREGIDO: Renombramos 'editPerson' a 'editTask'
  editTask(taskToEdit: Task) {
    this.task = { ...taskToEdit }; 
    this.isEditing = true;
  }
  
  // Requerimiento 4: Marcar como completada
  async toggleTaskStatus(task: Task) {
    const newStatus = task.status === 'pendiente' ? 'completada' : 'pendiente';
    if (task.id !== null) {
      await this.dbService.updateTaskStatus(task.id, newStatus);
      this.loadTasks();
    }
  }

  // CORREGIDO: Renombramos 'deletePerson' a 'deleteTask'
  async deleteTask(id: number | null) {
    if (id !== null) {
      // CORREGIDO: Llamamos a dbService.deleteTask() en lugar de deletePerson()
      await this.dbService.deleteTask(id);
      this.loadTasks();
    }
  }
}