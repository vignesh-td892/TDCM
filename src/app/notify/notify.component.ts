import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { Router } from '@angular/router';
import { NotificationService } from '../notification.service';

@Component({
  selector: 'app-notify',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notify.component.html',
  styleUrl: './notify.component.scss'
})
export class NotifyComponent {
  notifications: any;
  roleName: any;

  constructor(public modal: NgbActiveModal, private commonservice: CommonService, private router: Router, private notificationservice: NotificationService) {

  }
  ngOnInit() {
    this.roleName = sessionStorage.getItem('roleName');
    this.getNotificationDetails();
  }
  getNotificationDetails() {

    const params = {
      userId: sessionStorage.getItem('loggedInUser') // Convert to number
    };

    this.commonservice.getNotificationCount(params.userId, Apiendpoint.notificationDetails).subscribe((res) => {
      //console.log('params', res, res.body.count);
      this.notifications = res.body.details

    });
  }
  route(notify: any) {
    if (notify.firReferenceNo.startsWith('IPA')) {
      this.router.navigateByUrl('/ipc');
      return;
    }
    if (notify.mirId !== null) {
      this.router.navigate(['/taskmircalc'], { state: { mirDetails: notify } });
      this.markAsRead(notify.id);

    } else {
      this.router.navigate(['/taskfircalc'], { state: { firDetails: notify } });
      this.markAsRead(notify.id);

    }
    this.modal.close();
  }
  clearNotify() {
    const obj = [{
      id: 0,
      readYN: 1
    }];
    this.commonservice.postApinotificationmarkasReadclearall(Apiendpoint.notificationMarkNotificationAsRead, obj).subscribe((res) => {
      //console.log('response',res);
      this.getNotificationDetails();
      this.getNotificationCount();
    })
  }
  getNotificationCount() {
    //debugger;
    const params = {
      userId: sessionStorage.getItem('loggedInUser')// Convert to number
    };

    this.commonservice.getNotificationCount(params.userId, Apiendpoint.notificationCount).subscribe((res) => {
      //console.log('params', res,res.body.count);
      //  this.header.getNotificationCount = res.body.count;
      this.notificationservice.updateCount(res.body.count);
      //  this.cd.detectChanges();

    });
  }
  markAsRead(notification: any) {
    const obj = [{
      id: notification,
      readYN: 1
    }];
    this.commonservice.postApinotificationmarkasRead(obj, Apiendpoint.notificationMarkNotificationAsRead).subscribe((res) => {
      //console.log('response',res);
    })
    this.getNotificationCount();
    this.getNotificationDetails();
  }
}
