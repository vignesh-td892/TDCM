import { Component } from '@angular/core';
import {
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrModule, ToastrService } from 'ngx-toastr';
import { CommonService } from '../services/common.service';
import { ApiService } from '../services/api.service';
import { Apiendpoint } from '../api/apiendpoint';

@Component({
  selector: 'app-user-deactivate',
  standalone: true,
  imports: [ FormsModule,
    ReactiveFormsModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    TranslateModule,
    ToastrModule,
  ],
  templateUrl: './user-deactivate.component.html',
  styleUrl: './user-deactivate.component.scss'
})
export class UserDeactivateComponent {
  submitted = false;
  constructor(private router: Router,
    private fb: FormBuilder,
  private commonService:CommonService,
private apiService:ApiService){

  }
  ngOnInit(): void {
   
  }
  loginForm = this.fb.group({
    UserId: ['', Validators.required],
    status: ['', Validators.required],
    lang: ['en'],
  });
  get f() {
    return this.loginForm.controls;
  }
  deleteSubmit() {
    
    this.submitted = true;
    if (this.loginForm.invalid) {
      return;
    } else {
      // const obj: any = {};
      // obj['UserId'] = this.loginForm.value.UserId?.toString();
      // const statusValue = Number(this.loginForm.value.status) || 0;
      // obj['status'] = statusValue === 0 ? false : this.loginForm.value.status?.toString();
      const userId = this.loginForm.value.UserId?.toString();
  const status = Boolean(Number(this.loginForm.value.status));

  // Construct the URL with query parameters
  const apiUrl = `${Apiendpoint.userDeactivate}?UserId=${userId}&status=${status}`;
      this.apiService
        .postApiDelete(apiUrl)
        .subscribe({
          next: (ress) => {
            this.loginForm.reset();
            this.submitted = false;
         
          },
          error: (error) => {
            // this.toastr.error(error.error?.statusText);
           
          },
        });


    }
  }
}
