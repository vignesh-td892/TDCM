import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { Apiendpoint } from '../api/apiendpoint';

@Component({
  selector: 'app-acc-deactivate',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './acc-deactivate.component.html',
  styleUrl: './acc-deactivate.component.scss'
})
export class AccDeactivateComponent {
  submitted = false;

  constructor(private fb: FormBuilder, private apiService: ApiService) {}

  deactivateForm = this.fb.group({
    userId: ['', Validators.required],
    password: ['', Validators.required]
  });

  get f() {
    return this.deactivateForm.controls;
  }

  onSubmit() {
    this.submitted = true;
    if (this.deactivateForm.invalid) return;

    const query = new URLSearchParams({
      UserId: this.deactivateForm.value.userId?.toString() ?? '',
      status: 'false',
      password: this.deactivateForm.value.password?.toString() ?? ''
    }).toString();

    const apiUrl = `${Apiendpoint.AccountAccountDeactivationWeb}?${query}`;

    this.apiService.postApiDelete(apiUrl).subscribe({
      next: () => {
        this.deactivateForm.reset();
        this.submitted = false;
      },
      error: () => {
        // Keep submitted state for validation UI
      }
    });
  }
}
