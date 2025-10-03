import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AdminClassesService } from '../../core/services/admin-classes.service';
import { ClasseDto } from '../../api/model/classe-dto';
import { UtilisateurLightDto } from '../../api/model/utilisateur-light-dto'; // Ajouté
import { MatiereDto } from '../../api/model/matiere-dto'; // Ajouté

@Component({
    selector: 'app-classes',
    standalone: false,
    templateUrl: './classes.component.html',
    styleUrls: ['./classes.component.css']
})
export class ClassesComponent implements OnInit {

    classes: ClasseDto[] = [];
    selectedClasse: ClasseDto | null = null;
    isLoading = true;
    isEditing = false;
    showForm = false;

    constructor(
        private adminClassesService: AdminClassesService,
        private router: Router
    ) {}

    ngOnInit(): void {
        this.loadClasses();
    }

    loadClasses(): void {
        this.isLoading = true;
        this.adminClassesService.findAll().subscribe({
            next: (data) => {
                this.classes = data;
                this.isLoading = false;
            },
            error: () => { this.isLoading = false; }
        });
    }

    viewClasse(id: number): void {
        this.adminClassesService.findById(id).subscribe({
            next: (classe) => { this.selectedClasse = classe; }
        });
    }

    addClasse(): void {
        // Initialisation de l'objet avec le nouveau champ anneeScolaire
        this.selectedClasse = { id: undefined, nom: '', anneeScolaire: '' };
        this.isEditing = false;
        this.showForm = true;
    }

    editClasse(classe: ClasseDto): void {
        this.selectedClasse = { ...classe };
        this.isEditing = true;
        this.showForm = true;
    }

    saveClasse(): void {
        if (!this.selectedClasse || !this.selectedClasse.nom || !this.selectedClasse.anneeScolaire) return; // Validation simple

        if (this.isEditing && this.selectedClasse.id) {
            this.adminClassesService.modifierClasse(this.selectedClasse.id, this.selectedClasse).subscribe({
                next: (updated) => {
                    this.classes = this.classes.map(c => c.id === updated.id ? updated : c);
                    this.cancelForm();
                }
            });
        } else {
            this.adminClassesService.enregistrerClasse(this.selectedClasse).subscribe({
                next: (created) => {
                    this.classes.push(created);
                    this.cancelForm();
                }
            });
        }
    }

    supprimerClasse(id: number): void {
        // Remplacer confirm() par une modale custom dans une application réelle
        if (window.confirm('Voulez-vous vraiment supprimer cette classe ?')) {
            this.adminClassesService.delete(id).subscribe({
                next: () => {
                    this.classes = this.classes.filter(c => c.id !== id);
                    if (this.selectedClasse?.id === id) {
                        this.selectedClasse = null;
                    }
                },
                error: (err) => {
                    console.error("Erreur lors de la suppression:", err);
                    // Ici, afficher un message d'erreur à l'utilisateur
                }
            });
        }
    }

    cancelForm(): void {
        this.selectedClasse = null;
        this.showForm = false;
        this.isEditing = false;
    }

    // Nouvelle méthode pour redirection vers EtudiantsComponent
    voirEtudiants(classeId: number): void {
        this.router.navigate(['/teacher/classes', classeId, 'etudiants']);
    }
}




// import { Component, OnInit } from '@angular/core';
// import { Router } from '@angular/router';
// import { AdminClassesService } from '../../core/services/admin-classes.service';
// import { ClasseDto } from '../../api/model/classe-dto';
//
// @Component({
//     selector: 'app-classes',
//     standalone: false,
//     templateUrl: './classes.component.html',
//     styleUrls: ['./classes.component.css']
// })
// export class ClassesComponent implements OnInit {
//
//     classes: ClasseDto[] = [];
//     selectedClasse: ClasseDto | null = null;
//     isLoading = true;
//     isEditing = false;
//     showForm = false;
//
//     constructor(
//         private adminClassesService: AdminClassesService,
//         private router: Router
//     ) {}
//
//     ngOnInit(): void {
//         this.loadClasses();
//     }
//
//     loadClasses(): void {
//         this.isLoading = true;
//         this.adminClassesService.findAll().subscribe({
//             next: (data) => {
//                 this.classes = data;
//                 this.isLoading = false;
//             },
//             error: () => { this.isLoading = false; }
//         });
//     }
//
//     viewClasse(id: number): void {
//         this.adminClassesService.findById(id).subscribe({
//             next: (classe) => { this.selectedClasse = classe; }
//         });
//     }
//
//     addClasse(): void {
//         this.selectedClasse = { id: undefined, nom: '' };
//         this.isEditing = false;
//         this.showForm = true;
//     }
//
//     editClasse(classe: ClasseDto): void {
//         this.selectedClasse = { ...classe };
//         this.isEditing = true;
//         this.showForm = true;
//     }
//
//     saveClasse(): void {
//         if (!this.selectedClasse) return;
//
//         if (this.isEditing && this.selectedClasse.id) {
//             this.adminClassesService.modifierClasse(this.selectedClasse.id, this.selectedClasse).subscribe({
//                 next: (updated) => {
//                     this.classes = this.classes.map(c => c.id === updated.id ? updated : c);
//                     this.cancelForm();
//                 }
//             });
//         } else {
//             this.adminClassesService.enregistrerClasse(this.selectedClasse).subscribe({
//                 next: (created) => {
//                     this.classes.push(created);
//                     this.cancelForm();
//                 }
//             });
//         }
//     }
//
//     supprimerClasse(id: number): void {
//         if (confirm('Voulez-vous vraiment supprimer cette classe ?')) {
//             this.adminClassesService.delete(id).subscribe(() => {
//                 this.classes = this.classes.filter(c => c.id !== id);
//             });
//         }
//     }
//
//     cancelForm(): void {
//         this.selectedClasse = null;
//         this.showForm = false;
//         this.isEditing = false;
//     }
//
//     // 🔹 Nouvelle méthode pour redirection vers EtudiantsComponent
//     voirEtudiants(classeId: number): void {
//         this.router.navigate(['/teacher/classes', classeId, 'etudiants']);
//     }
// }
