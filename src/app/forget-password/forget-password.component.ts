import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { Apiendpoint } from '../api/apiendpoint';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
@Component({
  selector: 'app-forget-password',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './forget-password.component.html',
  styleUrl: './forget-password.component.scss'
})
export class ForgetPasswordComponent {
  isResetPasswordMode = false;
  step = 1;
  userId: any = '';
  phnNum: any='';  // You can fetch this dynamically if needed
  otp: string = '';
  newPassword: string = '';
  phoneNumber:string ='';
  confirmPassword:string ='';
  updateoldPassword:string='';
  updatenewPassword:string = '';
  updatePhn:string = '';
  updateconfirmPassword:string = '';
  personNumber:string='';

  constructor( private apiservice:ApiService, private toastr: ToastrService,private route:Router){

  }
  ngOnInit(): void {
    const currentUrl = this.route.url;
    this.userId = sessionStorage.getItem('personNumberTdc');
    this.isResetPasswordMode = currentUrl.includes('/reset-password');
  }
  submitUserId() {
    //console.log('User ID:', this.userId);
  }
  goToOtpStep() {
    if (this.userId) {
      const data ={ personNumber:this.userId};
      this.apiservice.postApi(data, Apiendpoint.OTPGeneration).subscribe((res)=>{
      //console.log('this',res);
      if(res.isSuccess){
        this.step = 2;

      }else{
        this.toastr.error(res.statusText);
      }
      });
      

      // Optional: Call API to send OTP here
    } else {
      // alert('Please enter User ID');
    }
  }

  verifyOtp() {
    if (this.otp) { // Replace with real verification logic
      const data ={ otp:this.otp,phoneNumber:this.phnNum};
      this.apiservice.postApi(data, Apiendpoint.OTPValidation).subscribe((res)=>{
      //console.log('this',res);
      if(res.isSuccess){
        this.step = 3;

      }else{
        this.toastr.error(res.statusText);
      }
      });
      //console.log('OTP verified successfully');
    } else {
      // alert('Invalid OTP');
    }
  }
  submitNewPassword() {
    if (!this.newPassword || !this.confirmPassword) {
      // alert('Please enter both password fields');
      return;
    }
  
    if (this.newPassword !== this.confirmPassword) {
      this.toastr.warning('Passwords do not match. Please confirm your password.');
      return;
    }
  
    const obj = {
      newPassword: this.newPassword,
      deviceId: "",
      deviceName: "",
      empID: this.userId
    };
  
    this.apiservice.postApi(obj, Apiendpoint.ForgotPassword).subscribe((res) => {
      if (res.isSuccess) {
        this.toastr.success(res.statusText);
        this.newPassword = '';
        this.confirmPassword = '';
        setTimeout(() => {
          this.route.navigate(['/login']);
        }, 2000);
      } else {
        this.toastr.error(res.statusText);
      }
    });
  }
  submitResetPassword() {
    const phone = sessionStorage.getItem('phoneNo');
    //console.log('pffffd',phone);
    if (!this.updateoldPassword || !this.updatenewPassword) {
      this.toastr.warning('Please fill all fields');
      return;
    }
  
    if (this.newPassword !== this.confirmPassword) {
      this.toastr.warning('Passwords do not match');
      return;
    }
  
    const obj = {
      empID: this.userId,
      oldPassword: this.updateoldPassword,
      newPassword: this.updatenewPassword,
      phoneNumber: phone?.toString(),
    };
  
    this.apiservice.postApi(obj, Apiendpoint.changePassword).subscribe(res => {
      if (res.isSuccess) {
        this.toastr.success('Password updated successfully');
        setTimeout(() => {
          this.route.navigate(['/login']);
        }, 2000);
      } else {
        this.toastr.error(res.statusText);
      }
    });
  }
  
  
}
