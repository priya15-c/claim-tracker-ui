import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  
  private host = 'app-claimtracker-api-01-hvcketgadubtgefm.westus3-01';
  private apiUrl = `https://${this.host}.azurewebsites.net/api/Claims`;

  claims: any[] = [];
  policyNumber = '';
  amount: number | null = null;
  selectedFile: File | null = null;
  loading = false;

  ngOnInit() {
    this.loadClaims();
  }

  loadClaims() {
    this.http.get<any[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.claims = data;
        this.cdr.detectChanges(); // पेज लोड होते ही तुरंत टेबल दिखाएगा
      },
      error: (err) => console.error('Error loading claims:', err)
    });
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0] || null;
  }

  submitClaim() {
    if (!this.policyNumber || !this.amount) return;

    this.loading = true;
    const formData = new FormData();
    formData.append('policyNumber', this.policyNumber);
    formData.append('amount', this.amount.toString());
    if (this.selectedFile) {
      formData.append('file', this.selectedFile);
    }

    this.http.post(this.apiUrl, formData).subscribe({
      next: (newClaim) => {
        this.claims = [...this.claims, newClaim]; // नया रिकॉर्ड तुरंत टेबल में जोड़ेगा
        this.policyNumber = '';
        this.amount = null;
        this.selectedFile = null;
        this.loading = false;
        this.cdr.detectChanges(); // बिना टाइप किए तुरंत स्क्रीन अपडेट करेगा
      },
      error: (err) => {
        console.error('Error submitting claim:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}

