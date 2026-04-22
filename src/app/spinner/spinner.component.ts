import { Component, inject } from '@angular/core';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner'; // Import NgxSpinnerService
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-spinner',
  standalone: true,
  imports:[NgxSpinnerModule],
  templateUrl: './spinner.component.html',
  styleUrls: ['./spinner.component.scss']
})
export class SpinnerComponent {
  private spinner = inject(NgxSpinnerService); // Injecting the spinner service
  private apiService = inject(ApiService); // Injecting the ApiService

  constructor() {}

  ngOnInit(): void {
    // You can call the method that triggers API call on initialization if needed
    this.makeApiCall();
  }

  makeApiCall(): void {
    this.spinner.show(); // Show the spinner before making the API call

    // You can replace 'getData()' with the actual API method from your ApiService
    this.apiService.getApi({ param1: 'value1' }, 'your-api-endpoint').subscribe(
      (response) => {
        this.spinner.hide(); // Hide spinner after successful response
      },
      (error) => {
        this.spinner.hide(); // Hide spinner in case of error
      }
    );
  }
}
