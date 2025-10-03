import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: false,
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {

    // Output event to notify the parent component (e.g., AppComponent)
    // to toggle the sidebar when the burger button is clicked.
    @Output()
    onToggleSidebar = new EventEmitter<void>();

    constructor(public authService: AuthService) { }

    ngOnInit(): void {
      // Initialization logic if needed
    }

    /**
     * Emits an event to the parent component to handle sidebar visibility.
     */
    public toggleSidebar(): void {
      this.onToggleSidebar.emit();
    }

    // Example method to display login status/username
    public get username(): string {
      // You'd use your actual AuthService method here
      // return this.authService.getCurrentUser()?.name || 'Utilisateur';
      return 'Utilisateur';
    }

    // Example method for logging out
    public logout(): void {
      // this.authService.logout();
    }

}
