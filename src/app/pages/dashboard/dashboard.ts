import { Component } from '@angular/core';
import { Header } from '../../layout/components/header/header';

@Component({
  imports: [Header],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {}
