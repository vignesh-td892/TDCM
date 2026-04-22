import { Component } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-mir-breakdown',
  standalone: true,
  imports: [CommonModule,FormsModule,ReactiveFormsModule],
  templateUrl: './mir-breakdown.component.html',
  styleUrl: './mir-breakdown.component.scss'
})
export class MirBreakdownComponent {
   tableHeaders: string[] = [
      'MIR ID', 'BOQ Number' ,'Reference No' , 'Revision No','Status','Description','Length','Breadth','Height','Number', 'Calc Qty'
    ];
  
    projectDataForGrid: any[] = [];
    selectedProject: any;
    loginUser: any;
    projectNo: any;
    projects: any[] = [];
    roleName:any;
  
    headerToKeyMap: { [key: string]: string } = {
      'MIR ID': 'mirid',
      'BOQ Number': 'boqno',
      
      'Reference No': 'referenceNo',
      'Revision No': 'revisionNo',
      'Status': 'clientApprovalStatus',
      'Description': 'description',
      'Length':'length',
      'Breadth' : 'breadth',
      'Height':'height',
      'Number':'number',
      'Calc Qty': 'currentQty',
    };
  
    constructor(
      private commonService: CommonService,
      private router: Router
    ) {}
  
    ngOnInit(): void {
      this.loginUser = sessionStorage.getItem('loggedInUser');
      this.projectNo = sessionStorage.getItem('projectNumber');
      this.roleName = sessionStorage.getItem('roleName');
      const boq = history.state.boq;
      //console.log('this.roleName',this.roleName)
      this.getAllProjects(boq)
     
    }
  
    getAllProjectsData(projectNo: any): void {
      const param = { projectNo: projectNo };
  
      this.commonService.getAllSiteEngineers2(param, Apiendpoint.getAllProjects).subscribe((res) => {
        //console.log('projects', res.body.details);
        this.projectDataForGrid = res.body?.details || [];
      });
    }
  
   
  
    getAllProjects(val:any): void {
      const param = { boq:val,projectNo:this.projectNo};
  
      this.commonService.getBOQbreakdown(param, Apiendpoint.MIRBOQCalculationNextLevelInfo).subscribe((res: { body: { details: never[]; }; }) => {
        //console.log('projects', res.body.details);
        this.projectDataForGrid = res.body.details || [];     });
    }

}
