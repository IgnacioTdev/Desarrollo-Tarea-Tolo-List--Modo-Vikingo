import { Component } from '@angular/core';
import { Platform } from '@ionic/angular'; // 👈 NECESARIO para saber cuándo el dispositivo está listo
import { ServiceDatabase } from './services/database.service'; // 👈 NECESARIO para inyectar el servicio

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  // El constructor ahora inyecta los servicios necesarios
  constructor(
    private platform: Platform,
    private dbService: ServiceDatabase // <--- Aquí inyectamos el servicio
  ) {
    this.initializeApp();
  }

  initializeApp() {
    // La DB debe inicializarse SOLO cuando la plataforma (móvil/web) esté lista.
    this.platform.ready().then(() => {
      console.log('Plataforma lista. Inicializando Base de Datos...');
      
      this.dbService.initDB() // <--- Llamada a la función clave
        .then(() => {
          console.log('✅ Base de datos inicializada con éxito.');
        })
        .catch(e => {
          // Si ves este error, el plugin de SQLite NO está instalado o sincronizado
          console.error('❌ ERROR FATAL: Fallo al inicializar la base de datos.', e);
        });
    });
  }
}
import { SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
