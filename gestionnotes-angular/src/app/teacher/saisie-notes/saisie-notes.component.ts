import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import { AdminClassesService } from '../../core/services/admin-classes.service';
import { AdminMatieresService } from '../../core/services/admin-matieres.service';
import { AdminNotesService } from '../../core/services/admin-notes.service';
import { UserService } from '../../core/services/user.service';

import { ClasseDto } from '../../api/model/classe-dto';
import { MatiereDto } from '../../api/model/matiere-dto';
import { NoteDto } from '../../api/model/note-dto';
import { UtilisateurLightDto } from '../../api/model/utilisateur-light-dto';

// Interface étendue pour inclure l'état du formulaire par étudiant
interface EtudiantNoteState extends UtilisateurLightDto {
  noteFormGroup: FormGroup; // Formulaire réactif pour la saisie de la note
}

@Component({
  selector: 'app-saisie-notes',
  standalone: false,
  templateUrl: './saisie-notes.component.html',
  styleUrls: ['./saisie-notes.component.css']
})
export class SaisieNotesComponent implements OnInit {

  classes: ClasseDto[] = [];
  matieres: MatiereDto[] = [];
  enseignants: UtilisateurLightDto[] = [];
//   filteredEnseignants: UtilisateurLightDto[] = [];

  etudiants: EtudiantNoteState[] = [];
  notes: NoteDto[] = [];

  // FormGroup global pour les sélections
  selectionForm: FormGroup;

  selectedClasse?: ClasseDto;
  selectedMatiere?: MatiereDto;
  selectedEnseignant?: UtilisateurLightDto;

  isLoadingClasses: boolean = false;
  isLoadingNotes: boolean = false;
  apiMessage: { type: 'success' | 'error', message: string } | null = null;

  constructor(
    private fb: FormBuilder,
    private classesService: AdminClassesService,
    private matieresService: AdminMatieresService,
    private notesService: AdminNotesService,
    private userService: UserService
  ) {
    this.selectionForm = this.fb.group({
      classe: ['', Validators.required],
      matiere: [{ value: '', disabled: true }, Validators.required],
      enseignant: [{ value: '', disabled: true }, Validators.required]
    });

    // Abonnements aux changements
    this.selectionForm.get('classe')?.valueChanges.subscribe(classeId => {
      const selectedClass = this.classes.find(c => c.id === +classeId);
      if (selectedClass) {
        this.onSelectClasse(selectedClass);
        this.selectionForm.get('matiere')?.enable();
      } else {
        this.selectionForm.get('matiere')?.disable();
        this.selectionForm.get('enseignant')?.disable();
      }
    });

    this.selectionForm.get('matiere')?.valueChanges.subscribe(matiereId => {
      const selectedMatiere = this.matieres.find(m => m.id === +matiereId);
      if (selectedMatiere) {
        this.onSelectMatiere(selectedMatiere);
        this.selectionForm.get('enseignant')?.enable();
      } else {
        this.selectionForm.get('enseignant')?.disable();
      }
    });

    this.selectionForm.get('enseignant')?.valueChanges.subscribe(ensId => {
      const selectedEns = this.enseignants.find(e => e.id === +ensId);
      if (selectedEns) {
        this.onSelectEnseignant(selectedEns);
      }
    });
  }

  ngOnInit(): void {
    this.loadClasses();
    this.loadEnseignants();
  }

  // ==============================
  //        Chargements
  // ==============================

  loadClasses() {
    this.isLoadingClasses = true;
    this.apiMessage = null;
    this.classesService.findAll().pipe(
      finalize(() => this.isLoadingClasses = false)
    ).subscribe({
      next: (data: ClasseDto[]) => this.classes = data,
      error: () => this.apiMessage = { type: 'error', message: "Erreur chargement classes." }
    });
  }

  loadEnseignants() {
    this.userService.findAll().subscribe({
      next: (data: UtilisateurLightDto[]) => this.enseignants = data,
      error: () => this.apiMessage = { type: 'error', message: "Erreur chargement enseignants." }
    });
  }

  // ==============================
  //        Sélections
  // ==============================

  onSelectClasse(classe: ClasseDto) {
    this.selectedClasse = classe;
    const lightEtudiants = classe.etudiants || [];
    this.etudiants = lightEtudiants.map(e => ({
      ...e,
      noteFormGroup: this.fb.group({
        valeur: ['', [Validators.required, Validators.min(0), Validators.max(20)]],
        commentaire: ['']
      })
    }));

    this.matieres = classe.matieres || [];
    this.selectedMatiere = undefined;
    this.selectedEnseignant = undefined;
    this.notes = [];

    this.selectionForm.get('matiere')?.setValue('', { emitEvent: false });
    this.selectionForm.get('enseignant')?.setValue('', { emitEvent: false });
  }

  onSelectMatiere(matiere: MatiereDto) {
    this.selectedMatiere = matiere;
    this.loadNotes();
  }

  onSelectEnseignant(enseignant: UtilisateurLightDto) {
    this.selectedEnseignant = enseignant;
  }

  // ==============================
  //        Notes
  // ==============================

  loadNotes() {
    if (!this.selectedMatiere) return;

    this.isLoadingNotes = true;
    this.notesService.findAll().pipe(
      finalize(() => this.isLoadingNotes = false)
    ).subscribe({
      next: (data: NoteDto[]) => {
        const etudiantIds = this.etudiants.map(e => e.id);
        this.notes = data.filter(n =>
          n.matiere?.id === this.selectedMatiere?.id &&
          n.etudiant?.id !== undefined &&
          etudiantIds.includes(n.etudiant.id)
        );
        this.updateEtudiantForms();
      },
      error: () => this.apiMessage = { type: 'error', message: "Erreur chargement notes." }
    });
  }

  private updateEtudiantForms(): void {
    this.etudiants.forEach(etudiant => {
      const existingNote = this.getNoteForEtudiant(etudiant.id);
      if (existingNote) {
        etudiant.noteFormGroup.patchValue({
          valeur: existingNote.valeur,
          commentaire: existingNote.commentaire
        }, { emitEvent: false });
      } else {
        etudiant.noteFormGroup.reset({ valeur: '', commentaire: '' }, { emitEvent: false });
      }
    });
  }

  addNote(etudiantId: number, formGroup: FormGroup) {
    if (!formGroup.valid || !this.selectedMatiere) return;

    const etudiant = this.etudiants.find(e => e.id === etudiantId);
    if (!etudiant) return;

    const existingNote = this.getNoteForEtudiant(etudiantId);
    const isEditing = !!existingNote;

    const noteData: NoteDto = {
      valeur: formGroup.value.valeur,
      commentaire: formGroup.value.commentaire,
      etudiant: { id: etudiant.id } as UtilisateurLightDto,
      matiere: { id: this.selectedMatiere.id } as MatiereDto
    };

    let operation$;
    let successMessage: string;

    if (isEditing && existingNote?.id) {
      operation$ = this.notesService.modifierNote(existingNote.id, { ...noteData, id: existingNote.id });
      successMessage = `Note de ${etudiant.prenom} ${etudiant.nom} modifiée.`;
    } else {
      operation$ = this.notesService.enregistrerNote(noteData);
      successMessage = `Note pour ${etudiant.prenom} ${etudiant.nom} ajoutée.`;
    }

    this.isLoadingNotes = true;
    this.apiMessage = null;

    operation$.pipe(finalize(() => this.isLoadingNotes = false)).subscribe({
      next: () => {
        this.apiMessage = { type: 'success', message: successMessage };
        this.loadNotes();
      },
      error: (err: HttpErrorResponse) => {
        this.apiMessage = { type: 'error', message: `Échec opération: ${err.statusText}.` };
      }
    });
  }

  deleteNote(note: NoteDto) {
    if (!note.id) return;
    this.notesService.delete(note.id).subscribe({
      next: () => {
        this.apiMessage = { type: 'success', message: 'Note supprimée avec succès.' };
        this.loadNotes();
      },
      error: () => this.apiMessage = { type: 'error', message: `Échec suppression.` }
    });
  }

  validateNote(event: any, formGroup: FormGroup) {
    let valeur = parseFloat(event.target.value);
    if (valeur < 0) valeur = 0;
    if (valeur > 20) valeur = 20;
    if (isNaN(valeur)) valeur = 0;
    formGroup.get('valeur')?.setValue(valeur, { emitEvent: false });
  }

  getNoteForEtudiant(etudiantId: number | undefined): NoteDto | undefined {
    return this.notes.find(n => n.etudiant?.id === etudiantId);
  }

  getButtonText(etudiantId: number | undefined): string {
    const note = this.getNoteForEtudiant(etudiantId);
    return note ? 'Modifier la Note' : 'Enregistrer la Note';
  }
}

