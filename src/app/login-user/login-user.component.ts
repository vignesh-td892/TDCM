import { Component, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule, NgClass, NgIf } from '@angular/common';
import { Apiendpoint } from '../api/apiendpoint';
import { ApiService } from '../services/api.service';
import { auth } from '../utils';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserService } from '../services/user.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-login-user',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, NgIf, NgClass],
  templateUrl: './login-user.component.html',
  styleUrls: ['./login-user.component.scss'] // Ensure the correct path to the styles
})
export class LoginUserComponent {
  loginForm: FormGroup;
  loading = false;
  passwordFieldType: string = 'password';
  isPasswordVisible = false;
  passwordErrorMessage: string | null = null; // Added to hold the password error message

  constructor(
    private formBuilder: FormBuilder,
    private toastr: ToastrService,
    private router: Router,
    private apiSer: ApiService,
    private authService: AuthService,
    private userService: UserService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef // Inject ChangeDetectorRef for manual change detection
  ) {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  // Submit method to handle form submission
  onSubmit(): void {
    if (this.loginForm.invalid) {
      //console.log('Form is invalid');
      this.loginForm.markAllAsTouched(); // Mark all fields as touched to show validation errors
      return;
    }

    this.loading = true;
    const obj = {
      userName: this.loginForm.value.email,
      password: this.loginForm.value.password,
      user_Type: 1,
      notificationToken:''
    };

    this.passwordErrorMessage = null; // Reset the password error message before making the request

    this.apiSer.postApi(obj, Apiendpoint.login).subscribe({
      next: (res) => {
        //console.log('Response:', res);

        if (res.isSuccess == true) {
          //debugger;
          sessionStorage.setItem('roleName', res.body.roleName);
        this.userService.setUserRole(res.body.roleName);
        //console.log('Session role:', sessionStorage.getItem('roleName'));
          const engFullName = res.body.details.engFullNameTdc;
          const position = res.body.details.positionEmd;
          const name = res.body.projectName;
          const ids = res.body.details.projectId;
          //console.log('anme id',name,ids);
          const user = {
            id: res.body.details.id,
            name: engFullName,
            role: position,
            userName: res.body.roleName,
            userRole: res.body.roleName,
            projectName:res.body.projectName,
            projectId:res.body.details.projectId,
            personNumber: res.body.details.personNumberTdc,
            projectNumber:res.body.details.projectProjectNumber
          };

          //console.log(user);
          sessionStorage.setItem(auth.tdcmToken, res.body.token);
          const token = sessionStorage.getItem(auth.tdcmToken);
          sessionStorage.setItem('user', JSON.stringify(user));
          this.userService.setUser(user);
          sessionStorage.setItem('roleId',res.body.details.roleId);
          sessionStorage.setItem('loggedInUser', res.body.details.personNumberTdc);
          sessionStorage.setItem('projectName', res.body.projectName);
          sessionStorage.setItem('projectId', res.body.details.projectId);
          sessionStorage.setItem('projectName', res.body.projectName);
          sessionStorage.setItem('projectId', res.body.details.projectId);
          sessionStorage.setItem('personNumberTdc',res.body.details.personNumberTdc);
          sessionStorage.setItem('projectNumber',res.body.details.projectProjectNumber);
          sessionStorage.setItem('phoneNo',res.body.details.phoneNo);

          // Apply theme based on role after successful login
          this.applyTheme(res.body.roleName);  // Apply theme here
          this.toastr.success('Logged In Successfully', 'Success', {
            timeOut: 2000,
            extendedTimeOut: 1000,
          });

          if (user.userRole === 'Construction Manager' || user.userRole == 'Project Manager' || user.userRole == 'Super Admin') {
            sessionStorage.setItem('role', res.body.roleName);
            const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
            this.router.navigate([returnUrl]);
          } else if (user.userRole === 'Admin') {
            this.router.navigate(['/dashboard']);
          } else if (user.userRole === 'QS Engineer' || user.userRole == 'QS Manager') {
            const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/qs-dashboard';
            this.router.navigate([returnUrl]);
          }else if (user.userRole === 'QAQC Manager' || user.userRole === 'QAQC Admin') {
            this.router.navigate(['/qaqc']);
          }else if(user.userRole === 'Resource Planner'){
            this.router.navigate(['/timesheetapproval']);

          } else {
            this.router.navigate(['/dashboard']);
          }
        } else {
          //debugger;
          // If the password is incorrect, set the error message
          if (res.statusText === 'Incorrect Username and Password') {
            this.passwordErrorMessage = 'Incorrect username or password';
          }
          this.toastr.error(res.statusText || 'Login failed', 'Error');
        }
      },
      error: (error) => {
        //debugger;
        //console.log('error API',error)
        this.toastr.error('An error occurred. Please try again.', 'Error');
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  get formControls() {
    return this.loginForm.controls;
  }

  // Toggle visibility of the password field
  togglePasswordVisibility() {
    this.isPasswordVisible = !this.isPasswordVisible;
    this.passwordFieldType = this.isPasswordVisible ? 'text' : 'password';
  }

  // Apply the theme based on the user's role
  applyTheme(role: string) {
    // Clear any previous theme classes
    document.body.classList.remove(
      'super-admin-theme',
      'qs-engineer-theme',
      'qaqc-engineer-theme',
      'construction-manager-theme',
      'project-manager-theme',
      'qaqc-manager-theme',
      'user-theme',
      'project-director-theme',
      'qs-manager-theme',
      'resource-planner-theme'
    );

    // Apply new theme based on the user's role
    switch (role) {
      case 'Super Admin':
        document.body.classList.add('super-admin-theme');
        break;
      case 'QS Engineer':
        document.body.classList.add('qs-engineer-theme');
        break;
      case 'QAQC Admin':
        document.body.classList.add('qaqc-engineer-theme');
        break;
      case 'Project Director':
        document.body.classList.add('project-director-theme');
        break;
      case 'Operational Director':
        document.body.classList.add('project-director-theme');
        break;
      case 'Resource Planner':
        document.body.classList.add('resource-planner-theme');
        break;
      case 'Construction Manager':
        document.body.classList.add('construction-manager-theme');
        break;
      case 'Project Manager':
        document.body.classList.add('project-manager-theme');
        break;
      case 'QAQC Manager':
        document.body.classList.add('qaqc-manager-theme');
        break;
      case 'QS Manager':
        document.body.classList.add('qs-manager-theme');
        break;
      default:
        document.body.classList.add('user-theme');  // Default theme for other users
        break;
    }
    // Trigger Angular's change detection to update the styles immediately
    this.cdr.detectChanges();  // Manually trigger change detection
  }
  forgetPassword(){
    this.router.navigate(['/forget-password']);
  }
}
