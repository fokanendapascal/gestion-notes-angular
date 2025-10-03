import { Injectable } from '@angular/core';
import {
    CanActivate,
    CanLoad,
    Route,
    UrlSegment,
    Router,
    CanActivateChild,
    ActivatedRouteSnapshot
} from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate, CanLoad, CanActivateChild {

    constructor(private authService: AuthService, private router: Router) {}

    /**
    * Vérifie si l'utilisateur possède l'un des rôles autorisés pour accéder à la route.
    * - Redirige vers /auth/login si non connecté.
    * - Redirige vers /access-denied si connecté mais sans rôle requis.
    */
//     private checkRole(allowedRoles?: string[]): boolean {
//         // 1. Vérification de la connexion (inchangé)
//         if (!this.authService.isLoggedIn()) {
//             this.router.navigate(['/auth/login']);
//             return false;
//         }
//
//         // Si aucune restriction de rôle n'est définie, accès autorisé (inchangé)
//         if (!allowedRoles || allowedRoles.length === 0) return true;
//
//         // Standardisation des rôles de l'utilisateur (logique de correction précédente)
//         const userRoles = (this.authService.getRoles() || [])
//             .map(role => {
//                 let roleString = String(role).toUpperCase();
//                 if (roleString.startsWith('ROLE_')) {
//                     roleString = roleString.substring(5); // Strips 'ROLE_'
//                 }
//                 return roleString; // Standardisé en MAJUSCULES (ex: 'STUDENT', 'ADMIN')
//             });
//
//         // 🛑 AJOUT CRUCIAL : L'Admin a toujours accès 🛑
//         const isAdmin = userRoles.includes('ADMIN'); // Vérifie la version standardisée
//         if (isAdmin) {
//           return true;
//         }
//
//         // 2. Normalise les rôles requis par la route en MAJUSCULES (inchangé)
//         const expectedRoles = allowedRoles.map(role => role.toUpperCase());
//
//         // 3. Vérifie si l'utilisateur possède au moins un des rôles requis (inchangé)
//         const hasRole = expectedRoles.some(expectedRole => userRoles.includes(expectedRole));
//
//         if (!hasRole) {
//           this.router.navigate(['/access-denied']);
//           return false;
//         }
//
//         return true;
//     }

    private checkRole(allowedRoles?: string[]): boolean {

         // Si aucune restriction de rôle n'est définie, accès autorisé
         if (!allowedRoles || allowedRoles.length === 0) return true;

         const userRoles = (this.authService.getRoles() || [])
             .map(role => {
                 let roleString = String(role).toUpperCase();
                 if (roleString.startsWith('ROLE_')) {
                     roleString = roleString.substring(5); // Strips 'ROLE_'
                 }
                 return roleString; // Returns standardized uppercase role (e.g., 'STUDENT')
             });

         const expectedRoles = allowedRoles.map(role => role.toUpperCase());

         // 3. Vérifie si l'utilisateur possède au moins un des rôles requis
         const hasRole = expectedRoles.some(expectedRole => userRoles.includes(expectedRole));

         if (!hasRole) {
             this.router.navigate(['/access-denied']);
             return false;
         }

         return true;
    }

    canActivate(route: ActivatedRouteSnapshot): boolean {
        return this.checkRole(route.data['roles'] as string[]);
    }

    canLoad(route: Route, segments: UrlSegment[]): boolean {
        return this.checkRole(route.data && route.data['roles'] as string[]);
    }

    canActivateChild(childRoute: ActivatedRouteSnapshot): boolean {
        return this.checkRole(childRoute.data['roles'] as string[]);
    }
}












