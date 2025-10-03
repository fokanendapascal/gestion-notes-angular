import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { MenuItem } from '../models/menu.model';
import { RegisterRequestDto } from '../../api/model/register-request-dto'; // Assuming this import is correct

@Injectable({
    providedIn: 'root'
})
export class MenuService {

    private readonly ALL_ROLES = [
        RegisterRequestDto.RoleEnum.Student,
        RegisterRequestDto.RoleEnum.Teacher,
        RegisterRequestDto.RoleEnum.Admin
    ];

    private menuItems: MenuItem[] = [

        // 🚀 NOUVEL ÉLÉMENT GÉNÉRAL : MON PROFIL
        {
            label: 'Mon profil',
            path: '/profile',
            roles: this.ALL_ROLES,
            icon: 'fa-user-circle',
            section: 'Général'
        },

        // 🔹 Étudiant
        { label: 'Dashboard Étudiant', path: '/student/dashboard', roles: [RegisterRequestDto.RoleEnum.Student], icon: 'fa-tachometer-alt', section: 'Étudiant' },
        { label: 'Mon relevé', path: '/student/releves', roles: [RegisterRequestDto.RoleEnum.Student], icon: 'fa-clipboard-list', section: 'Étudiant' },
        { label: 'Charts Étudiant', path: '/student/charts', roles: [RegisterRequestDto.RoleEnum.Student], icon: 'fa-chart-line', section: 'Étudiant' },

        // 🔹 Enseignant
        { label: 'Dashboard Enseignant', path: '/teacher/dashboard', roles: [RegisterRequestDto.RoleEnum.Teacher], icon: 'fa-chalkboard-teacher', section: 'Enseignant' },
        { label: 'Classes', path: '/teacher/classes', roles: [RegisterRequestDto.RoleEnum.Teacher], icon: 'fa-school', section: 'Enseignant' },
        { label: 'Saisie des notes', path: '/teacher/saisie-notes', roles: [RegisterRequestDto.RoleEnum.Teacher], icon: 'fa-marker', section: 'Enseignant' },
        { label: 'Gestion des matières', path: '/teacher/gestion-matieres', roles: [RegisterRequestDto.RoleEnum.Teacher], icon: 'fa-book-open', section: 'Enseignant' },

        // 🔹 Admin
        { label: 'Dashboard Admin', path: '/admin/dashboard', roles: [RegisterRequestDto.RoleEnum.Admin], icon: 'fa-cogs', section: 'Admin' },
        { label: 'Gestion des comptes', path: '/admin/gestion-comptes', roles: [RegisterRequestDto.RoleEnum.Admin], icon: 'fa-users-cog', section: 'Admin' },
        { label: 'Relevés en masse', path: '/admin/releves-masse', roles: [RegisterRequestDto.RoleEnum.Admin], icon: 'fa-file-export', section: 'Admin' },
        { label: 'Statistiques', path: '/admin/statistiques', roles: [RegisterRequestDto.RoleEnum.Admin], icon: 'fa-chart-pie', section: 'Admin' }
    ];

    constructor(private auth: AuthService) {}

    /**
     * Retourne les items accessibles pour l'utilisateur courant.
     * Cette version corrige les problèmes de casse et de préfixe ('ROLE_') dans les rôles.
     * @returns {MenuItem[]} Le menu filtré par les rôles de l'utilisateur.
     */
    getMenu(): MenuItem[] {

        console.log('User Roles:', this.auth.getRoles());

        // Standardisation des rôles de l'utilisateur: retire le préfixe 'ROLE_' et met en minuscule.
        const userRoles: string[] = (this.auth.getRoles() || [])
        .map(role => {
            let roleString = String(role).toUpperCase();
            if (roleString.startsWith('ROLE_')) {
                roleString = roleString.substring(5); // Enlève 'ROLE_'
            }
            return roleString.toLowerCase();
        });

        if (userRoles.length === 0) return [];

        // L'Admin voit tout
        const adminRoleString = String(RegisterRequestDto.RoleEnum.Admin).toLowerCase();
        const isAdmin = userRoles.includes(adminRoleString);
        if (isAdmin) {
            return this.menuItems;
        }

        // Filtre les items: l'item est inclus si AU MOINS un de ses rôles requis
        // correspond à un des rôles de l'utilisateur.
        return this.menuItems.filter(item =>
            item.roles.some(requiredRole => {
                // Le rôle requis est également converti en minuscule pour la comparaison.
                const requiredRoleString = String(requiredRole).toLowerCase();
                return userRoles.includes(requiredRoleString);
            })
        );
    }
}






