import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';
import { ToastrService } from 'ngx-toastr';
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-qaqc-inspection',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './qaqc-inspection.component.html',
  styleUrl: './qaqc-inspection.component.scss'
})
export class QaqcInspectionComponent {
  activeTab: string = 'completed'; // Default tab is 'Completed'

  tableData: any[] = [];

  filteredData: any[] = [];
  projectNumber:any;
  projects:any;
  selectedProject:any;
  roleName:any;
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50

  constructor(private commonservice:CommonService,private toastr: ToastrService) {}

  ngOnInit(){
   this.projectNumber = sessionStorage.getItem('projectNumber');
   this.roleName = sessionStorage.getItem('roleName');
   this.getAllProjects();
   this.getFir();
  }

  setTab(tab: string) {
    this.activeTab = tab;
    this.getFir();
  }
  onProjectChange(selectedProject:any){

    this.projectNumber = selectedProject;
    //console.log('Selected project:', selectedProject);
      this.getFir();
  }


  getAllProjects() {
    this.commonservice.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details)
      this.projects = res.body.details;
      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      //console.log('projects', this.projects);
    })
  }


  getFir(){
    if(!this.projectNumber) return;
      const param = { projectId: this.projectNumber,status:this.activeTab == 'completed' ? 1:0 };
      this.commonservice.getFirStatus(param, Apiendpoint.FIRQAQCTaskManagementFir).subscribe((res: any) => {
        this.filteredData = res.body.details;
        //console.log('this.qaqc',this.tableData);
        // this.updatePaginatedDetails();
      }, (error) => {
        this.toastr.error('Failed to fetch material details', 'Error', {
          timeOut: 3000,
          progressBar: true,
          extendedTimeOut: 2000,
        });
      });
    }
}
