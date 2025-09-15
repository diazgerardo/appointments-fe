import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PatientsService } from '../../services/patients.service';
import { Patient } from '../../models';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './patients.component.html'
})
export class PatientsComponent implements OnInit {
  items: Patient[] = [];
  model: Patient = { fullName: '', email: '', phone: '' };

  constructor(private api: PatientsService) {}
  ngOnInit() { this.load(); }
  load(){ this.api.list().subscribe(d => this.items = d); }
  add(){
    if (!this.model.fullName.trim()) return;
    this.api.create(this.model).subscribe(() => { this.model = { fullName: '' }; this.load(); });
  }
}

