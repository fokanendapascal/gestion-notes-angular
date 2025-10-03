import { Component, AfterViewInit, Input, OnChanges, SimpleChanges, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';
import { NoteDto } from '../../api/model/note-dto';

// Enregistrement des éléments Chart.js nécessaires
Chart.register(...registerables);

@Component({
  selector: 'app-student-charts',
  standalone: false,
  templateUrl: './charts.component.html',
  styleUrl: './charts.component.css'
})
export class ChartsComponent implements AfterViewInit, OnChanges, OnDestroy {

  @Input() notes: NoteDto[] = [];
  @ViewChild('moyenneCanvas') canvasRef!: ElementRef<HTMLCanvasElement>; // Référence au DOM

  chart!: Chart;

  /**
   * Initialisation du graphique une fois que la vue est prête.
   */
  ngAfterViewInit(): void {
    this.initChart();
  }

  /**
   * Mise à jour du graphique lorsque les données d'entrée (notes) changent.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['notes'] && this.chart) {
      this.updateChart();
    }
  }

  /**
   * Nettoyage : Destruction du graphique lors de la destruction du composant.
   */
  ngOnDestroy(): void {
      if (this.chart) {
          this.chart.destroy();
      }
  }

  /**
   * Initialise l'objet Chart.js.
   */
  initChart() {
    // Utilisation de la référence ViewChild
    const ctx = this.canvasRef.nativeElement;

    // Configuration de base du graphique
    const config: ChartConfiguration = {
        type: 'bar' as ChartType,
        data: {
          labels: ['Semestre 1', 'Semestre 2'],
          datasets: [{
              label: 'Moyenne Pondérée',
              data: [0, 0],
              backgroundColor: ['#3B82F6', '#10B981'], // Bleu et Vert pour S1 et S2
              borderColor: ['#2563EB', '#059669'],
              borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false, // Permet un meilleur contrôle de la taille
          plugins: {
              legend: { display: true, position: 'top' },
              title: { display: true, text: 'Moyenne Pondérée par Semestre (sur 20)' }
          },
          scales: {
              y: {
                  beginAtZero: true,
                  max: 20,
                  ticks: { stepSize: 5 },
                  // Ajout d'une ligne de référence pour la réussite (10/20)
                  // Ceci est souvent implémenté via un plugin d'annotation, mais pour la simplicité, on se concentre sur les échelles.
              }
          }
        }
    };

    this.chart = new Chart(ctx, config);
    this.updateChart();
  }

  /**
   * Calcule la moyenne pondérée pour un ensemble de notes.
   */
  private calculateMoyennePonderee(filteredNotes: NoteDto[]): number {
      if (filteredNotes.length === 0) return 0;

      const totalPonderation = filteredNotes.reduce((sum, n) =>
          // Utilisation de la coalescence nulle (?? 0) pour la robustesse
          sum + ((n.valeur ?? 0) * (n.matiere?.coefficient ?? 0))
      , 0);

      const totalCoefficient = filteredNotes.reduce((sum, n) =>
          sum + (n.matiere?.coefficient ?? 0)
      , 0);

      // Retourne la moyenne (avec gestion de la division par zéro)
      return totalCoefficient > 0 ? totalPonderation / totalCoefficient : 0;
  }

  /**
   * Met à jour les données du graphique avec les nouvelles notes.
   */
  updateChart() {
    const notesS1 = this.notes.filter(n => n.semestre === 1);
    const notesS2 = this.notes.filter(n => n.semestre === 2);

    const moyenneS1 = this.calculateMoyennePonderee(notesS1);
    const moyenneS2 = this.calculateMoyennePonderee(notesS2);

    // Limitation à deux décimales pour l'affichage propre
    const precisionS1 = parseFloat(moyenneS1.toFixed(2));
    const precisionS2 = parseFloat(moyenneS2.toFixed(2));

    this.chart.data.datasets[0].data = [precisionS1, precisionS2];
    this.chart.update(); // Redessine le graphique avec les nouvelles données
  }
}








// import { Component, AfterViewInit, Input, OnChanges, SimpleChanges } from '@angular/core';
// import { Chart, ChartConfiguration } from 'chart.js';
// import { NoteDto } from '../../api/model/note-dto';
//
// @Component({
//   selector: 'app-student-charts',
//   standalone: false,
//   templateUrl: './charts.component.html',
//   styleUrl: './charts.component.css'
// })
// export class ChartsComponent implements AfterViewInit, OnChanges {
//
//   @Input() notes: NoteDto[] = [];
//   chart!: Chart;
//
//   ngAfterViewInit(): void {
//     this.initChart();
//   }
//
//   ngOnChanges(changes: SimpleChanges): void {
//     if (changes['notes'] && this.chart) {
//       this.updateChart();
//     }
//   }
//
//   initChart() {
//     const ctx = document.getElementById('moyenneChart') as HTMLCanvasElement;
//     this.chart = new Chart(ctx, {
//       type: 'bar',
//       data: {
//         labels: ['Semestre 1', 'Semestre 2'],
//         datasets: [{ label: 'Moyenne', data: [0, 0], backgroundColor: ['#3B82F6', '#10B981'] }]
//       },
//       options: {
//         responsive: true,
//         plugins: { legend: { display: true } },
//         scales: { y: { beginAtZero: true, max: 20 } }
//       }
//     });
//     this.updateChart();
//   }
//
//   updateChart() {
//     const moyenneS1 = this.notes.filter(n => n.semestre === 1)
//                                 .reduce((sum, n) => sum + (n.valeur ?? 0), 0) /
//                      Math.max(this.notes.filter(n => n.semestre === 1).length, 1);
//
//     const moyenneS2 = this.notes.filter(n => n.semestre === 2)
//                                 .reduce((sum, n) => sum + (n.valeur ?? 0), 0) /
//                      Math.max(this.notes.filter(n => n.semestre === 2).length, 1);
//
//     this.chart.data.datasets[0].data = [moyenneS1, moyenneS2];
//     this.chart.update();
//   }
// }
