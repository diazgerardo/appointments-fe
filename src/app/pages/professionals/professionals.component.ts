import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProfessionalsService } from '../../services/professionals.service';
import { Professional } from '../../models';

@Component({
  selector: 'app-professionals',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './professionals.component.html'
})
export class ProfessionalsComponent implements OnInit {
  pros: Professional[] = [];
  model: Professional = { fullName: '', email: '', phone: '', specialty: '' };

  constructor(private api: ProfessionalsService) {}
  ngOnInit() { this.load(); }
  load() { this.api.list().subscribe(d => this.pros = d); }
  add() {
    if (!this.model.fullName.trim()) return;
    this.api.create(this.model).subscribe(() => { this.model = { fullName: '' }; this.load(); });
  }
}

