import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../shared/shared.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ClassesComponent } from './classes.component';
import { EtudiantsComponent } from './etudiants/etudiants.component';
import { ClassesRoutingModule } from './classes-routing.module';

@NgModule({
    declarations: [
      ClassesComponent,
      EtudiantsComponent
    ],
    imports: [
      CommonModule,
      SharedModule,
      FormsModule,
      ReactiveFormsModule,
      ClassesRoutingModule
    ],
    exports: [
      ClassesComponent,
      EtudiantsComponent
    ]
})
export class ClassesModule {}
