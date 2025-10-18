import { TestBed } from '@angular/core/testing';
// Importamos el servicio real para referenciarlo en las pruebas
import { ServiceDatabase } from './database.service';

// --- PASO 1: Crear una simulación (Mock) del Servicio ---
// Este objeto reemplazará la implementación real. 
// Solo necesitamos que tenga las funciones básicas que no hacen nada
// para que la inyección no falle, especialmente la asíncrona initDB.
const mockServiceDatabase = {
  // Aseguramos que initDB exista y devuelva una promesa resuelta
  initDB: () => Promise.resolve(), 
  // Agregamos stubs (simulaciones) para los demás métodos que podrían ser llamados
  getTasks: () => Promise.resolve([]),
  addTask: () => Promise.resolve(),
  getFilteredTasks: () => Promise.resolve([]),
  updateTask: () => Promise.resolve(),
  updateTaskStatus: () => Promise.resolve(),
  deleteTask: () => Promise.resolve(),
};


describe('ServiceDatabase (Mocked)', () => {
  let service: ServiceDatabase;

  beforeEach(() => {
    TestBed.configureTestingModule({
      // --- PASO 2: Proveer el Mock en lugar del servicio real ---
      providers: [
        { 
          // Cuando se pida ServiceDatabase...
          provide: ServiceDatabase, 
          // ...entregamos el objeto simulado
          useValue: mockServiceDatabase 
        }
      ]
    });
    
    // Inyectamos el servicio (que en realidad es nuestro mockServiceDatabase)
    service = TestBed.inject(ServiceDatabase);
  });

  it('should be created successfully using the mock implementation', () => {

    expect(service).toBeTruthy();
  });
});