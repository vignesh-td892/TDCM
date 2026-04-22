import { Component, ViewChild } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonModule } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { HeaderComponent } from '../header/header.component';
import { ChangeDetectorRef } from '@angular/core';
import { NotificationService } from '../notification.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule,HeaderComponent,],
  templateUrl: './notification.component.html',
  styleUrl: './notification.component.scss'
})
export class NotificationComponent {
  notifications:any;
  selectedNotification: any = null;
  roleName:any;
  @ViewChild(HeaderComponent) header!: HeaderComponent;
constructor(private commonService:CommonService,private modalService: NgbModal,private cd: ChangeDetectorRef,
  private notificationService: NotificationService, private router:Router
){}
ngOnInit(){
  this.roleName = sessionStorage.getItem('roleName');
  this.getNotificationDetails();
}
  getNotificationDetails(){
      
       const params = {
            userId: sessionStorage.getItem('loggedInUser')// Convert to number
          };
        
          this.commonService.getNotificationCount(params.userId, Apiendpoint.notificationDetails).subscribe((res) => {
            //console.log('params', res,res.body.count);
            this.notifications = res.body.details
            
          });
    }

    markAsRead(notification: any){
      const obj =[ {
        id:notification,
        readYN:1
      }];
      this.commonService.postApinotificationmarkasRead(obj,Apiendpoint.notificationMarkNotificationAsRead).subscribe((res)=>{
        //console.log('response',res);
      })
      this.getNotificationCount();
      this.getNotificationDetails();
    }
    openModal(notification: any,content:any): void {
      this.selectedNotification = notification;
      this.markAsRead(notification.id);
      this.modalService.open(content, { centered: true });


    }
  
    // Method to close the modal
    closeModal(): void {
      this.selectedNotification = null;
      this.getNotificationDetails();
    }
    clearNotify(){
      const obj =[ {
        id:0,
        readYN:1
      }];
      this.commonService.postApinotificationmarkasReadclearall(Apiendpoint.notificationMarkNotificationAsRead,obj).subscribe((res)=>{
        //console.log('response',res);
        this.getNotificationDetails();
        this.getNotificationCount();
      })
    }
  route(notify:any){
    //console.log('notify',notify);
    if(notify.mirId){
    this.router.navigate(['/taskmircalc'], { state: { mirDetails:notify } });

    }else{
      this.router.navigate(['/taskfircalc'], { state: { mirDetails:notify } });

    }
  }
    getNotificationCount(){
      //debugger;
     const params = {
          userId: sessionStorage.getItem('loggedInUser') // Convert to number
        };

        this.commonService.getNotificationCount(params.userId, Apiendpoint.notificationCount).subscribe((res) => {
          //console.log('params', res,res.body.count);
          //  this.header.getNotificationCount = res.body.count;
            this.notificationService.updateCount(res.body.count);
          //  this.cd.detectChanges();

        });
  }
}
