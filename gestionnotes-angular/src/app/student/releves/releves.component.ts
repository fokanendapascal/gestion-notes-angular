import { Component, Input, OnInit } from '@angular/core';
import { AdminRelevesService } from '../../core/services/admin-releves.service';

@Component({
  selector: 'app-releves',
  standalone: false,
  templateUrl: './releves.component.html',
  styleUrls: ['./releves.component.css']
})
export class RelevesComponent implements OnInit {

  @Input() studentId?: number;

  // Nouveaux états pour l'expérience utilisateur (UX)
  isDownloadingPdf: boolean = false;
  isDownloadingExcel: boolean = false;

  errorMessage: string | null = null;

  constructor(private relevesService: AdminRelevesService) {}

  ngOnInit(): void {
    // Le composant est simple, ngOnInit ne contient pas de logique de chargement asynchrone ici.
  }

  /**
   * Lance le téléchargement du relevé de notes au format PDF.
   */
  downloadPdf() {
    this.errorMessage = null; // Réinitialiser le message d'erreur
    if (!this.studentId) {
      this.errorMessage = "L'ID de l'étudiant est manquant pour la génération du PDF.";
      return;
    }

    this.isDownloadingPdf = true;

    this.relevesService.genererPdf(this.studentId).subscribe({
      next: blobData => {
        const blob = new Blob(blobData as any, { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');

        a.href = url;
        a.download = `releve_${this.studentId}_${new Date().toISOString().split('T')[0]}.pdf`;

        document.body.appendChild(a); // Nécessaire pour Firefox
        a.click();

        window.URL.revokeObjectURL(url);
        document.body.removeChild(a); // Nettoyage
      },
      error: err => {
        console.error("Erreur de téléchargement PDF:", err);
        this.errorMessage = "Impossible de générer le PDF. Le service est peut-être indisponible.";
      },
      complete: () => {
        this.isDownloadingPdf = false;
      }
    });
  }

  /**
   * Lance le téléchargement du relevé de notes au format Excel.
   */
  downloadExcel() {
    this.errorMessage = null; // Réinitialiser le message d'erreur
    if (!this.studentId) {
      this.errorMessage = "L'ID de l'étudiant est manquant pour la génération de l'Excel.";
      return;
    }

    this.isDownloadingExcel = true;

    this.relevesService.genererExcel(this.studentId).subscribe({
      next: blobData => {
        // Type MIME pour Excel (xlsx)
        const type = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        const blob = new Blob(blobData as any, { type: type });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');

        a.href = url;
        a.download = `releve_${this.studentId}_${new Date().toISOString().split('T')[0]}.xlsx`;

        document.body.appendChild(a);
        a.click();

        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      },
      error: err => {
        console.error("Erreur de téléchargement Excel:", err);
        this.errorMessage = "Impossible de générer le fichier Excel. Veuillez vérifier la connexion.";
      },
      complete: () => {
        this.isDownloadingExcel = false;
      }
    });
  }
}









// import { Component, Input, OnInit } from '@angular/core';
// import { AdminRelevesService } from '../../core/services/admin-releves.service';
//
// @Component({
//   selector: 'app-releves',
//   standalone: false,
//   templateUrl: './releves.component.html',
//   styleUrls: ['./releves.component.css']
// })
// export class RelevesComponent implements OnInit {
//   @Input() studentId?: number;
//
//   constructor(private relevesService: AdminRelevesService) {}
//
//   ngOnInit(): void {}
//
//   downloadPdf() {
//     if (!this.studentId) return;
//     this.relevesService.genererPdf(this.studentId).subscribe(blobData => {
//       const blob = new Blob(blobData as any, { type: 'application/pdf' });
//       const url = window.URL.createObjectURL(blob);
//       const a = document.createElement('a');
//       a.href = url;
//       a.download = 'releve.pdf';
//       a.click();
//       window.URL.revokeObjectURL(url);
//     });
//   }
//
//   downloadExcel() {
//     if (!this.studentId) return;
//     this.relevesService.genererExcel(this.studentId).subscribe(data => {
//       console.log('Excel généré', data);
//     });
//   }
// }
