import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { environment } from '../environment/environment';

@Component({
  selector: 'app-user-guid',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './user-guid.component.html',
  styleUrl: './user-guid.component.scss'
})
export class UserGuidComponent {
  tableHeaders: string[] = ['Serial Number', 'Description', 'Path'];

  constructor(private commonservie:CommonService){}

tableData:any[] = [];
 ngOnInit() {
  this.commonservie.getcm({},Apiendpoint.EmployeeGetUserManual).subscribe(res=>{
    this.tableData = res.body.details;
  })
 }
  onFileClick(filePath: string): void {
       // const baseUrl = 'http://192.168.2.141:10001/wwwroot/';
       // const baseUrl = environment.baseUrl+'wwwroot/';
       const baseUrl = environment.baseUrl.replace(/\/api\/$/, '/');
       const fullUrl = baseUrl + filePath;
       window.open(fullUrl, '_blank');
     //   sessionStorage.setItem('skipAuth', 'true');
     //   const newWindow = window.open(fullUrl, '_blank',);
     // if (newWindow) {
     //   newWindow.focus();
     // }
     }


}
