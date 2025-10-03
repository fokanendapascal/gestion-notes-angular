import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminClassesService } from '../../../core/services/admin-classes.service';
import { ClasseDto } from '../../../api/model/classe-dto';
import { UtilisateurDto } from '../../../api/model/utilisateur-dto';

@Component({
    selector: 'app-etudiants',
    standalone: false,
    templateUrl: './etudiants.component.html',
    styleUrls: ['./etudiants.component.css']
})
export class EtudiantsComponent implements OnInit {

  classeId!: number;
  classe?: ClasseDto;
  students: UtilisateurDto[] = [];
  isLoading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private adminClassesService: AdminClassesService
  ) {}

  ngOnInit(): void {
    this.classeId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.classeId) {
      this.loadClasse();
    }
  }

  // Charger la classe avec ses étudiants
  loadClasse(): void {
    this.isLoading = true;
    this.adminClassesService.findById(this.classeId).subscribe({
      next: (c) => {
        this.classe = c;
        this.students = c.etudiants || [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  // Redirection vers le profil étudiant
  voirProfile(studentId: number): void {
    this.router.navigate(['/student/profile', studentId]);
  }

  // Redirection vers le relevé de notes
  voirReleve(studentId: number): void {
    this.router.navigate(['/student/releves', studentId]);
  }
}
