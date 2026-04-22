import { Component } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-qs-project-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './qs-project-details.component.html',
  styleUrl: './qs-project-details.component.scss'
})
export class QsProjectDetailsComponent {
  tableHeaders: string[] = [
    'Project Name', 'Location', 'Contract Value', 'Commencement Date', 'Completion Date', 'Variation Order Value', 'EOT Duration', 'New Completion Date', 'Revised Contract Value',
    'Retention (%)', 'Advance Recovery (%)', 'Vat (%)'
  ];

  projectDataForGrid: any[] = [];
  selectedProject: any;
  loginUser: any;
  projectNo: any;
  projects: any[] = [];
  roleName: any;

  headerToKeyMap: { [key: string]: string } = {
    'Project Name': 'projectFullName',
    'Location': 'location',
    'Contract Value': 'contractValue',
    'Commencement Date': 'startDate',
    'Completion Date': 'endDate',
    'Variation Order Value': 'variation_Order_Value',
    'EOT Duration': 'eoT_Duration',
    'New Completion Date': 'new_Completion_Date',
    'Revised Contract Value': 'revised_Contract_Value',
  };

  headerToKeyMap2: { [key: string]: string } = {
    'Project Name': 'qsEditedProjectName',
    'Location': 'qsEditedLocation',
    'Contract Value': 'qsEditedContractValue',
    'Commencement Date': 'qsEditedStartDate',
    'Completion Date': 'qsEditedEndDate',
    'Variation Order Value': 'qsEditedVariation_Order_Value',
    'EOT Duration': 'qsEditedEOT_Duration',
    'New Completion Date': 'qsEditedNew_Completion_Date',
    'Revised Contract Value': 'qsEditedRevised_Contract_Value',
    'Retention (%)': 'retention',
    'Advance Recovery (%)': 'advanceRecovery',
    'Vat (%)': 'vat',
  };

  isEditEnable: boolean = false;

  constructor(
    private commonService: CommonService,
    private router: Router,
    private toaster: ToastrService
  ) { }

  ngOnInit(): void {
    this.loginUser = sessionStorage.getItem('loggedInUser');
    this.projectNo = sessionStorage.getItem('projectNumber');
    this.roleName = sessionStorage.getItem('roleName');

    if (this.roleName === 'QS Manager') {
      this.getAllProjects();
    }

    if (this.projectNo) {
      this.getAllProjectsData(this.projectNo);
    }
  }

  getAllProjectsData(projectNo: any): void {
    const param = { projectNo: projectNo };

    this.commonService.getAllSiteEngineers2(param, Apiendpoint.getAllProjects).subscribe((res) => {
      this.projectDataForGrid = res.body?.details.map((val: any) => {
        val.qsEditedStartDate = this.formatDate(val.qsEditedStartDate)
        val.qsEditedEndDate = this.formatDate(val.qsEditedEndDate)
        val.qsEditedNew_Completion_Date = this.formatDate(val.qsEditedNew_Completion_Date);
        return val

      }) || [];
    });
  }

  onProjectChange(selectedProject: any) {
    this.selectedProject = selectedProject;
    this.getAllProjectsData(this.selectedProject);
  }

  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      this.projects = res.body.details.length ? res.body.details : [];
      console.log(this.projects)
    })
  }


  //#region Edit project

  editProjectInfo() {
    this.isEditEnable = !this.isEditEnable;
  }

  updateProjectInfo() {
    // this.isEditEnable = !this.isEditEnable;
    const projectNo = sessionStorage.getItem('projectNumber')
    let payload = {
      "qsEditedProjectName": this.projectDataForGrid[0].qsEditedProjectName,
      "qsEditedLocation": this.projectDataForGrid[0].qsEditedLocation,
      "qsEditedContractValue": this.projectDataForGrid[0].qsEditedContractValue.toString(),
      "qsEditedStartDate": this.projectDataForGrid[0].qsEditedStartDate,
      "qsEditedEndDate": this.projectDataForGrid[0].qsEditedEndDate,
      "qsEditedEOT_Duration": this.projectDataForGrid[0].qsEditedEOT_Duration,
      "qsEditedVariation_Order_Value": this.projectDataForGrid[0].qsEditedVariation_Order_Value,
      "qsEditedNew_Completion_Date": this.projectDataForGrid[0].qsEditedNew_Completion_Date,
      "qsEditedRevised_Contract_Value": this.projectDataForGrid[0].qsEditedRevised_Contract_Value,
      "retention":  this.projectDataForGrid[0].retention,
      "advanceRecovery":  this.projectDataForGrid[0].advanceRecovery,
      "vat":  this.projectDataForGrid[0].vat
    };
    console.log(this.projectDataForGrid)
    this.commonService.updateProjectInfo(Apiendpoint.qsUpdateProject, projectNo, payload).subscribe((res: any) => {
      if (res) {
        this.toaster.success('Project Information Updated successfully.')
        if (this.roleName === 'Super Admin') {
          this.getAllProjects();
        }

        if (this.projectNo) {
          this.getAllProjectsData(this.projectNo);
        }
        this.isEditEnable = !this.isEditEnable;
      }
    })
  }

  toggleEdit() {
    this.isEditEnable = !this.isEditEnable;
  }

  onDateChange(event: any, key: string) {
    console.log(event, key)
    this.projectDataForGrid[0][key] = this.formatDate(new Date(event.target.value));
  }

  get isQsEngineer() {
    return sessionStorage.getItem('roleName') === 'QS Engineer'
  }


  calculateRevisedAmount(headerName: string) {
    if (headerName === 'Contract Value' || headerName === 'Variation Order Value') {
      this.projectDataForGrid[0].qsEditedRevised_Contract_Value =
        (parseFloat(this.projectDataForGrid[0].qsEditedContractValue) || 0) +
        (parseFloat(this.projectDataForGrid[0].qsEditedVariation_Order_Value) || 0)
    }
  }

  formatDate(date: Date): string {
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    const year = d.getFullYear();
    return `${year}-${month}-${day}`; // 'YYYY-MM-DD'
  }


  formatDate2(date: Date): string {
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    const year = d.getFullYear();
    return `${day}-${month}-${year}`; // 'YYYY-MM-DD'
  }

  //#endregion

}
