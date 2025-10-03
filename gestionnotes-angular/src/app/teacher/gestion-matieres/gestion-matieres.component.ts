import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize, map } from 'rxjs';

// Services API
import { AdminMatieresService } from '../../core/services/admin-matieres.service';
import { AdminClassesService } from '../../core/services/admin-classes.service';
import { UserService } from '../../core/services/user.service';

// DTOs
import { MatiereDto } from '../../api/model/matiere-dto';
import { UtilisateurDto } from '../../api/model/utilisateur-dto';
import { ClasseDto } from '../../api/model/classe-dto';


@Component({
  selector: 'app-gestion-matieres',
  standalone: false,
  templateUrl: './gestion-matieres.component.html',
  styleUrls: ['./gestion-matieres.component.css']
})
export class GestionMatieresComponent implements OnInit {

  matieres: MatiereDto[] = [];
  matiereForm!: FormGroup;
  matiereToEdit: MatiereDto | null = null;
  submitButtonText: string = 'Ajouter la Matière';

  // États de chargement
  isLoading: boolean = false;
  isClassesLoading: boolean = false;
  isEnseignantsLoading: boolean = false;
  apiMessage: { type: 'success' | 'error', message: string } | null = null;

  // Données de référence réelles
  classes: ClasseDto[] = [];
  enseignants: UtilisateurDto[] = [];

  // Injection des services
  constructor(
    private fb: FormBuilder,
    private adminMatieresService: AdminMatieresService,
    private adminClassesService: AdminClassesService,
    private userService: UserService
  ) {
    this.createForm();
  }

  ngOnInit(): void {
    this.loadMatieres();
    this.loadClasses();
    this.loadEnseignants();
  }

  public createForm(): void {
    this.matiereForm = this.fb.group({
      nom: ['', Validators.required],
      coefficient: ['', [Validators.required, Validators.min(1), Validators.max(10)]],
      // Les contrôles commencent activés, leur état sera géré dans loadClasses/loadEnseignants
      enseignantId: ['', Validators.required],
      classeId: ['', Validators.required]
    });
  }

  // --- Chargement des classes (Gestion du disabled via FormControl) ---
  public loadClasses(): void {
    this.isClassesLoading = true;
    this.matiereForm.get('classeId')?.disable(); // Désactive le contrôle pendant le chargement

    this.adminClassesService.findAll().pipe(
      finalize(() => this.isClassesLoading = false)
    ).subscribe({
      next: (data) => {
        this.classes = data;
        if (data.length > 0) {
            this.matiereForm.get('classeId')?.enable(); // Active si des données sont présentes
        }
      },
      error: (err: HttpErrorResponse) => {
        console.error("Erreur lors du chargement des classes:", err);
        // Le contrôle reste désactivé en cas d'erreur ou d'absence de données
        this.apiMessage = { type: 'error', message: `Échec du chargement des classes (${err.status}).` };
      }
    });
  }

  // --- Chargement des enseignants (Gestion du disabled via FormControl) ---
  public loadEnseignants(): void {
    this.isEnseignantsLoading = true;
    this.matiereForm.get('enseignantId')?.disable(); // Désactive le contrôle pendant le chargement

    this.userService.findAll().pipe(
      map((utilisateurs: UtilisateurDto[]) => utilisateurs.filter((u: UtilisateurDto) => (u as any).role === 'TEACHER')),
      finalize(() => this.isEnseignantsLoading = false)
    ).subscribe({
      next: (data: UtilisateurDto[]) => {
        this.enseignants = data;
        if (data.length > 0) {
            this.matiereForm.get('enseignantId')?.enable(); // Active si des données sont présentes
        }
      },
      error: (err: HttpErrorResponse) => {
        console.error("Erreur lors du chargement des enseignants:", err);
        this.apiMessage = { type: 'error', message: `Échec du chargement des enseignants (${err.status}).` };
      }
    });
  }

  // --- Chargement des matières ---
  public loadMatieres(): void {
    this.isLoading = true;
    this.apiMessage = null;

    this.adminMatieresService.findAll().pipe(
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: (data) => {
        this.matieres = data;
      },
      error: (err: HttpErrorResponse) => {
        console.error("Erreur lors du chargement des matières:", err);
        this.apiMessage = { type: 'error', message: `Échec du chargement des matières (${err.status}).` };
      }
    });
  }

  // --- Soumission du formulaire (Ajout/Modification) ---
  public onSubmit(): void {
    if (this.matiereForm.invalid) {
      this.matiereForm.markAllAsTouched();
      this.apiMessage = { type: 'error', message: "Veuillez corriger les erreurs du formulaire." };
      return;
    }

    this.isLoading = true;
    this.apiMessage = null;

    // S'assurer que les valeurs des contrôles disabled sont incluses
    const formValues = this.matiereForm.getRawValue();

    const matiereData: MatiereDto = {
        nom: formValues.nom,
        coefficient: Number(formValues.coefficient),
        enseignant: { id: Number(formValues.enseignantId) },
        classe: { id: Number(formValues.classeId) }
    };

    let operation$: any;
    let messageSucces: string;

    if (this.matiereToEdit && this.matiereToEdit.id !== undefined) {
      operation$ = this.adminMatieresService.modifierMatiere(this.matiereToEdit.id, matiereData);
      messageSucces = `Matière ${this.matiereToEdit.nom} modifiée avec succès!`;
    } else {
      operation$ = this.adminMatieresService.enregistrerMatiere(matiereData);
      messageSucces = 'Matière ajoutée avec succès!';
    }

    operation$.pipe(
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: () => {
        this.apiMessage = { type: 'success', message: messageSucces };
        this.loadMatieres();
        this.resetForm();
      },
      error: (err: HttpErrorResponse | any) => {
        console.error("Erreur lors de l'enregistrement de la matière:", err);
        this.apiMessage = { type: 'error', message: `Échec de l'enregistrement: ${err.error?.message || err.statusText || 'Erreur inconnue'}` };
      }
    });
  }

  public editMatiere(matiere: MatiereDto): void {
    this.matiereToEdit = matiere;
    this.submitButtonText = `Modifier ${matiere.nom}`;

    this.matiereForm.patchValue({
      nom: matiere.nom,
      coefficient: matiere.coefficient,
      enseignantId: matiere.enseignant?.id || '',
      classeId: matiere.classe?.id || ''
    });
    this.apiMessage = null;
  }

  public deleteMatiere(matiere: MatiereDto): void {
    if (!matiere.id) {
        this.apiMessage = { type: 'error', message: "Impossible de supprimer: ID manquant." };
        return;
    }

    this.isLoading = true;
    this.adminMatieresService.delete(matiere.id).pipe(
        finalize(() => this.isLoading = false)
    ).subscribe({
        next: () => {
            this.apiMessage = { type: 'success', message: `Matière ${matiere.nom} supprimée avec succès.` };
            this.loadMatieres();
        },
        error: (err: HttpErrorResponse) => {
            console.error("Erreur lors de la suppression:", err);
            this.apiMessage = { type: 'error', message: `Échec de la suppression: ${err.statusText}` };
        }
    });
  }

  public resetForm(): void {
    this.matiereForm.reset();
    this.matiereForm.patchValue({
        nom: '',
        coefficient: null,
        enseignantId: '',
        classeId: ''
    });
    this.matiereToEdit = null;
    this.submitButtonText = 'Ajouter la Matière';
    this.apiMessage = null;

    // Après le reset, il faut rétablir l'état d'activation/désactivation basé sur la présence des données
    if (this.enseignants.length === 0) {
        this.matiereForm.get('enseignantId')?.disable();
    } else {
        this.matiereForm.get('enseignantId')?.enable();
    }

    if (this.classes.length === 0) {
        this.matiereForm.get('classeId')?.disable();
    } else {
        this.matiereForm.get('classeId')?.enable();
    }
  }

  /**
   * Tente de récupérer le nom complet de l'enseignant, soit depuis l'objet MatiereDto (si complet),
   * soit en effectuant une recherche locale dans le tableau 'enseignants' par ID.
   */
  public getEnseignantNomComplet(matiere: MatiereDto): string {
    if (matiere.enseignant?.nom) {
        const prenom = (matiere.enseignant as any).prenom;
        return prenom ? `${prenom} ${matiere.enseignant.nom}` : matiere.enseignant.nom;
    }

    if (matiere.enseignant?.id) {
        // Recherche locale par ID dans la liste des enseignants chargés
        const localEnseignant = this.enseignants.find(ens => ens.id === matiere.enseignant?.id);
        if (localEnseignant?.nom) {
            // Utilise le prénom et le nom si trouvés localement
            return `${localEnseignant.prenom || ''} ${localEnseignant.nom}`.trim();
        }
        // Fallback: afficher l'ID si le nom n'a pas pu être trouvé (API incomplète + pas de correspondance locale)
        return `ID: ${matiere.enseignant.id}`;
    }

    return 'Non assigné';
  }

  /**
   * Tente de récupérer le nom de la classe, soit depuis l'objet MatiereDto (si complet),
   * soit en effectuant une recherche locale dans le tableau 'classes' par ID.
   */
  public getClasseNom(matiere: MatiereDto): string {
    if (matiere.classe?.nom) {
      return matiere.classe.nom;
    }

    if (matiere.classe?.id) {
        // Recherche locale par ID dans la liste des classes chargées
        const localClasse = this.classes.find(cls => cls.id === matiere.classe?.id);
        if (localClasse?.nom) {
            return localClasse.nom;
        }
        // Fallback: afficher l'ID si le nom n'a pas pu être trouvé
        return `ID: ${matiere.classe.id}`;
    }

    return 'Non assignée';
  }

}
