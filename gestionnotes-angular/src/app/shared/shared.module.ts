import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LoaderComponent } from './components/loader/loader.component';
import { ModalComponent } from './components/modal/modal.component';
import { TableComponent } from './components/table/table.component';
import { FilterSemestrePipe } from './pipes/filter-semestre.pipe';
import { AccessDeniedComponent } from './access-denied/access-denied.component';
import { ProfileComponent } from './profile/profile.component';

@NgModule({
  declarations: [
    TableComponent,
    LoaderComponent,
    ModalComponent,
    FilterSemestrePipe,
    AccessDeniedComponent,
    ProfileComponent
  ],
  imports: [CommonModule],
  exports: [
    CommonModule,
    TableComponent,
    LoaderComponent,
    ModalComponent,
    FilterSemestrePipe,
    AccessDeniedComponent, // Export pour pouvoir l’utiliser dans AppRoutingModule
    ProfileComponent
  ]
})
export class SharedModule {}


