import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { TeacherRoutingModule } from './teacher-routing.module';
import { SharedModule } from '../shared/shared.module';
import { ClassesModule } from './classes/classes.module';

import { AuthGuard } from '../core/guards/auth.guard';
import { RoleGuard } from '../core/guards/role.guard';

import { TeacherDashboardComponent } from './dashboard/teacher-dashboard.component';
import { SaisieNotesComponent } from './saisie-notes/saisie-notes.component';
import { GestionMatieresComponent } from './gestion-matieres/gestion-matieres.component';

@NgModule({
  declarations: [
    TeacherDashboardComponent,
    SaisieNotesComponent,
    GestionMatieresComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    ClassesModule,       // Contient ClassesComponent + EtudiantsComponent
    TeacherRoutingModule // Routage spécifique au teacher
  ],
  providers: [
    AuthGuard,
    RoleGuard
  ]
})
export class TeacherModule {}
