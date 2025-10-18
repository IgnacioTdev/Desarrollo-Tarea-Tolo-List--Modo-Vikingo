import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomePage } from './home.page';

// Definición de las rutas para el módulo Home
const routes: Routes = [
  {
    path: '', // Ruta base, normalmente coincide con /home
    component: HomePage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  // Es crucial EXPORTAR el RouterModule para que el módulo principal pueda usar estas rutas
  exports: [RouterModule],
})
// La clase debe estar correctamente nombrada y EXPORTADA
export class HomePageRoutingModule {}
