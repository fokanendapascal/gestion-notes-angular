import { Component, OnInit, Input } from '@angular/core';
import { MenuService } from '../../services/menu.service';
import { MenuItem } from '../../models/menu.model';

// Définition du type pour le menu regroupé
interface MenuSection {
    section: string;
    items: MenuItem[];
}

@Component({
    selector: 'app-menu',
    standalone: false,
    templateUrl: './menu.component.html',
    styleUrls: ['./menu.component.css']
})
export class MenuComponent implements OnInit {

    // L'Input pour l'état de réduction de la Sidebar
    @Input() isSidebarCollapsed: boolean = false;

    // Le tableau des éléments de menu filtrés (brut)
    private rawMenuItems: MenuItem[] = [];

    // Le tableau des éléments de menu regroupés par section pour l'affichage dans le template
    public sectionedMenuItems: MenuSection[] = [];

    // Injecte le MenuService
    constructor(private menuService: MenuService) {}

    ngOnInit(): void {
        // 1. Récupère les éléments de menu filtrés
        this.rawMenuItems = this.menuService.getMenu();

        // 2. Regroupe les éléments par section pour une meilleure présentation
        this.sectionedMenuItems = this.groupMenuItemsBySection(this.rawMenuItems);
    }

    /**
     * Regroupe les éléments de menu par leur propriété 'section'.
     * @param items Le tableau brut des MenuItem.
     * @returns Un tableau d'objets contenant la section et les items associés.
     */
    private groupMenuItemsBySection(items: MenuItem[]): MenuSection[] {
        if (!items || items.length === 0) return [];

        const grouped = items.reduce((acc, item) => {
            const sectionKey = item.section || 'Général'; // Utilise 'Général' si la section n'est pas définie

            if (!acc[sectionKey]) {
                acc[sectionKey] = { section: sectionKey, items: [] };
            }
            acc[sectionKey].items.push(item);
            return acc;
        }, {} as Record<string, MenuSection>);

        // Convertit l'objet en tableau pour l'itération dans *ngFor
        return Object.values(grouped);
    }

    /**
     * Méthode pour suivre les éléments du menu dans le *ngFor.
     * Améliore les performances lors de la mise à jour des listes.
     */
    trackByPath(index: number, item: MenuItem): string {
      return item.path;
    }

    /**
     * TrackBy pour les sections de menu.
     */
    trackBySection(index: number, section: MenuSection): string {
        return section.section;
    }
}

