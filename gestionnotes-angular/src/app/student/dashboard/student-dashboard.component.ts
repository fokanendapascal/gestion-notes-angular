import { Component, OnInit } from '@angular/core';
import { NoteDto } from '../../api/model/note-dto';
import { AdminNotesService } from '../../core/services/admin-notes.service';
import { AuthService } from '../../core/services/auth.service';
import { Observable, BehaviorSubject, combineLatest, filter, switchMap, map, tap, catchError, of } from 'rxjs';

// Interface pour le tableau de bord, si la structure du modèle n'est pas suffisante
interface NoteDisplay extends NoteDto {
    // Peut être utile pour ajouter des calculs ou des états locaux à la note
}

@Component({
    selector: 'app-student-dashboard',
    standalone: false,
    templateUrl: './student-dashboard.component.html',
    styleUrls: ['./student-dashboard.component.css']
})
export class StudentDashboardComponent implements OnInit {

    notes$!: Observable<NoteDisplay[]>;

    moyenneGenerale$!: Observable<number>;

    // Gère l'état de chargement
    isLoading$ = new BehaviorSubject<boolean>(true);

    // Gère les erreurs
    error$ = new BehaviorSubject<string | null>(null);

    // Utilisé par [(ngModel)] du <select>
    selectedSemestre?: number;

    // Subject pour déclencher le filtrage RxJS
    private selectedSemestre$ = new BehaviorSubject<number | undefined>(undefined);

    constructor(
        private notesService: AdminNotesService,
        private authService: AuthService
    ) {}

    ngOnInit(): void {
        this.loadDashboardData();
    }

    private loadDashboardData(): void {
        this.isLoading$.next(true);
        this.error$.next(null); // Réinitialiser l'erreur

        // 1. Chaîne pour obtenir l'ID de l'utilisateur et charger TOUTES ses notes
        const allStudentNotes$ = this.authService.currentUserFull$.pipe(
            // S'assurer que l'utilisateur et l'ID existent
            filter(user => !!user && !!user.id),
            // Utiliser switchMap pour annuler les requêtes en cours si l'utilisateur changeait
            switchMap(user =>
                this.notesService.findAll().pipe(
                    // Filtrer uniquement les notes de l'étudiant actuel
                    map(allNotes => allNotes.filter(n => n.etudiant?.id === user!.id)),
                    // Gérer l'erreur de l'API
                    catchError(err => {
                        console.error("Erreur de chargement des notes: ", err);
                        this.error$.next("Impossible de charger les notes. Veuillez réessayer plus tard.");
                        return of([]); // Retourner un tableau vide en cas d'erreur
                    })
                )
            ),
            // Une fois les notes chargées (succès ou échec), arrêter le chargement
            tap(() => this.isLoading$.next(false))
        );

        // 2. Combinaison des notes de l'étudiant (brutes) et du filtre de semestre (Subject)
        this.notes$ = combineLatest([
            allStudentNotes$,
            this.selectedSemestre$
        ]).pipe(
            // Appliquer le filtre
            map(([notes, semestre]) =>
                semestre ? notes.filter(n => n.semestre === semestre) : notes
            )
        );

        // 3. Calcul de la moyenne pondérée des notes affichées
        this.moyenneGenerale$ = this.notes$.pipe(
            map(notes => {
                if (!notes.length) return 0;

                const totalPonderation = notes.reduce((sum, n) => sum + ((n.valeur ?? 0) * (n.matiere?.coefficient ?? 0)), 0);
                const totalCoefficient = notes.reduce((sum, n) => sum + (n.matiere?.coefficient ?? 0), 0);

                return totalCoefficient > 0 ? totalPonderation / totalCoefficient : 0;
            })
        );
    }

    /**
     * Met à jour le filtre de semestre via le BehaviorSubject.
     * Déclenché par le (change) du <select>.
     */
    filterSemestre(semestre?: number): void {
        this.selectedSemestre = semestre; // Mettre à jour l'état local du ngModel
        this.selectedSemestre$.next(semestre); // Déclencher la logique RxJS
    }
}



// import { Component, OnInit } from '@angular/core';
// import { NoteDto } from '../../api/model/note-dto';
// import { AdminNotesService } from '../../core/services/admin-notes.service';
// import { AuthService } from '../../core/services/auth.service';
//
// @Component({
//     selector: 'app-student-dashboard',
//     standalone: false,
//     templateUrl: './student-dashboard.component.html',
//     styleUrls: ['./student-dashboard.component.css']
// })
// export class StudentDashboardComponent implements OnInit {
//
//     notes: NoteDto[] = [];
//     private allStudentNotes: NoteDto[] = [];
//
//     studentId?: number;
//     selectedSemestre?: number;
//
//     constructor(
//         private notesService: AdminNotesService,
//         private authService: AuthService
//     ) {}
//
//     ngOnInit(): void {
//         this.authService.currentUserFull$.subscribe(user => {
//             if (user && user.id) {
//                 this.studentId = user.id;
//                 this.loadAllStudentNotes();
//             }
//         });
//     }
//
//     loadAllStudentNotes() {
//         if (!this.studentId) return;
//
//         this.notesService.findAll().subscribe(notes => {
//             this.allStudentNotes = notes.filter(n => n.etudiant?.id === this.studentId);
//             this.notes = this.allStudentNotes;
//         });
//     }
//
//     filterSemestre(semestre?: number) {
//         this.selectedSemestre = semestre;
//         this.notes = semestre ? this.allStudentNotes.filter(n => n.semestre === semestre) : this.allStudentNotes;
//     }
// }



