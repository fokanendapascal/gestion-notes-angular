
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { UtilisateurDto } from '../../api/model/utilisateur-dto';

@Component({
  selector: 'app-profile',
  standalone: false,
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  // student est renommé en user pour être plus général (enseignant, admin, etc.)
  user?: UtilisateurDto;
  isLoading: boolean = true;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    // S'abonner aux changements de l'utilisateur courant
    this.authService.currentUser$.subscribe(user => {
      this.user = user ?? undefined;
      this.isLoading = false; // Arrête le chargement une fois les données reçues
    });
  }

  /**
   * Formate le rôle de l'utilisateur pour l'affichage (ex: 'TEACHER' devient 'Enseignant').
   * @param role Le rôle de l'utilisateur.
   * @returns Le rôle formaté.
   */
  public formatRole(role: string | undefined): string {
    if (!role) {
      return 'Non défini';
    }
    switch (role.toUpperCase()) {
      case 'STUDENT':
        return 'Étudiant';
      case 'TEACHER':
        return 'Enseignant';
      case 'ADMIN':
        return 'Administrateur';
      default:
        return role;
    }
  }
}

