import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-estudiante-dashboard',
  imports: [RouterLink],
  templateUrl: './estudiante-dashboard.html',
  styleUrl: './estudiante-dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EstudianteDashboard {}
