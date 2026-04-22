import { CommonModule, DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { DprService } from '../services/dpr.service';
import { an } from '@fullcalendar/core/internal-common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-material-receipt',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './material-receipt.component.html',
  styleUrl: './material-receipt.component.scss'
})
export class MaterialReceiptComponent {
  proMat: boolean = true;
  otherMat: any;
  sortColumn: string = 'S No';
  sortDirection: 'asc' | 'desc' = 'asc';
  selectedTab: string = 'proMat';
  selectedSubTab: string = 'inprogress';
  matHeaders: string[] = ['GRN No', 'Supplier'];
  currentTableData: any[] = [];
  selectedProject: any = 'undefined';
  paginatedDetails: any[] = [];
  currentPage: number = 1;
  pageSize: number = 5; // Default entries per page
  pageSizes: number[] = [5, 10, 20, 50];
  searchQuery: any;
  totalActivities: any;
  proNumber: any;
  count: number = 0;
  projects: any;
  roleName: any;

  tableData1: any = [];
  tableData2: any = [];
  tableData3: any = [];
  constructor(private commonservice: CommonService, private dprservice: DprService, private datePipe: DatePipe) {

  }

  ngOnInit() {
    this.proNumber = sessionStorage.getItem('projectNumber');
    this.roleName = sessionStorage.getItem('roleName');
    this.getAllProjects();
    this.subTab(this.selectedSubTab);
  }

  currentTab(tabId: string) {
    //console.log('tabbb',tabId);
    if (!this.proNumber) return;
    this.selectedTab = tabId;
    this.proMat = (this.selectedTab === 'proMat') ? true : false;

    if (this.selectedTab === 'otherMat') {
      // this.currentTableData = [];
      const params = { status: 4, projectNo: this.proNumber };

      this.commonservice.getmirstatus(params, Apiendpoint.GetAllMaterialReceipt).subscribe((res => {
        this.tableData2 = res.body.details;
        this.currentTableData = this.tableData2;
        this.count = this.currentTableData.length;
      }))
    } else {
      this.subTab(this.selectedSubTab);
    }

  }
  onProjectChange(selectedProject: any) {
    this.proMat = true;

    this.proNumber = selectedProject;
    //console.log('Selected project:', selectedProject);
    this.currentTab(this.selectedTab);

  }


  getAllProjects() {
    this.commonservice.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details)
      this.projects = res.body.details;
      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      //console.log('projects', this.projects)
    })
  }
  // getGrn() {
  // const EmpId = '270043';
  // const params = { EmpId };
  // this.dprService.getSiteEngineerApi(params, Apiendpoint.GetAllGRNNo).subscribe({
  //   next: (data: any) => {
  //     this.totalActivities = data.body.details;
  //     this.grnList = [...this.totalActivities]
  //     this.count = data.body.count;
  //     //console.log('Received GRN List:', this.grnList);
  //     this.updateDisplayedGrnList(); 
  //   }
  // });

  // }

  subTab(tabId: any) {
    const empId = sessionStorage.getItem('personNumberTdc');
    const params = { status: tabId == 'inprogress' ? 3 : tabId == 'completed' ? 2 : 1, projectNo: this.proNumber };
    this.selectedSubTab = tabId;
    //console.log("1", this.selectedSubTab)
    if (this.selectedSubTab === 'inprogress') {
      //debugger;
      this.commonservice.getmirstatus(params, Apiendpoint.materialReceipt).subscribe((res => {
        this.tableData1 = res.body.details;
        //console.log('table 1',this.tableData1,'table data',res.body.details);
        this.currentTableData = this.tableData1;
        this.count = this.currentTableData.length;
      }))
      //console.log("2", this.currentTableData)

    } else if (this.selectedSubTab === 'notStarted') {
      this.commonservice.getmirstatus(params, Apiendpoint.materialReceipt).subscribe((res => {
        this.tableData2 = res.body.details;
        this.currentTableData = this.tableData2;
        this.count = this.currentTableData.length;
      }))
      //console.log("3", this.currentTableData)

    } else if (this.selectedSubTab === 'completed') {
      this.commonservice.getmirstatus(params, Apiendpoint.materialReceipt).subscribe((res => {
        this.tableData3 = res.body.details;
        this.count = this.currentTableData.length;
      }))
      this.currentTableData = this.tableData3;
      //console.log("4", this.currentTableData)
    }
  }


  sortData(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.currentTableData.sort((a, b) => {
      const aValue = a[this.sortColumn];
      const bValue = b[this.sortColumn];

      // Handle sorting for numbers and strings
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return this.sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else {
        return this.sortDirection === 'asc'
          ? (aValue > bValue ? 1 : -1)
          : (aValue < bValue ? 1 : -1);
      }
    });
  }


  materialDetails = this.currentTableData;
  filterActivities(): void {
    //debugger;
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';

    if (searchTerm) {
      this.materialDetails = this.totalActivities.filter((activity: { issuedFIRNo?: any; description?: any; boqNo?: any; clientApprovalStatus?: any }) => {
        return (
          activity.description?.toLowerCase().includes(searchTerm) ||
          (typeof activity.issuedFIRNo === 'string' ? activity.issuedFIRNo.includes(searchTerm) : String(activity.issuedFIRNo).includes(searchTerm)) ||
          (typeof activity.description === 'string' ? activity.description.includes(searchTerm) : String(activity.description).includes(searchTerm)) ||
          (typeof activity.clientApprovalStatus === 'string' ? activity.clientApprovalStatus.includes(searchTerm) : String(activity.clientApprovalStatus).includes(searchTerm)) ||
          (typeof activity.boqNo === 'string' ? activity.boqNo.includes(searchTerm) : String(activity.boqNo).includes(searchTerm))
        );
      });
    } else {
      this.materialDetails = [...this.totalActivities];
    }
    // this.updatePaginatedDetails();
  }
  // updatePaginatedDetails(): void {
  //   const start = (this.currentPage - 1) * this.pageSize;
  //   const end = start + this.pageSize;
  //   this.paginatedDetails = this.materialDetails.slice(start, end);
  //   // this.count = this.paginatedDetails.length;
  // }

  // updatePageSize(size:any): void {
  //   this.pageSize = size;
  //   this.currentPage = 1; // Reset to first page
  //   this.updatePaginatedDetails();
  // }

  // prevPage(): void {
  //   if (this.currentPage > 1) {
  //     this.currentPage--;
  //     this.updatePaginatedDetails();
  //   }
  // }

  // nextPage(): void {
  //   if (this.currentPage < this.totalPages()) {
  //     this.currentPage++;
  //     this.updatePaginatedDetails();
  //   }
  // }

  // setPage(page: number): void {
  //   this.currentPage = page;
  //   this.updatePaginatedDetails();
  // }

  // totalPages(): number {
  //   if (!this.materialDetails || this.materialDetails.length === 0) {
  //     return 1;  // Handle case where there's at least 1 page
  //   }
  //   return Math.ceil(this.materialDetails.length / this.pageSize);
  // }

  // projectNumber:any;
  // onProjectChange(selectedProject:any){

  //   this.projectNumber = selectedProject;
  //   //console.log('Selected project:', selectedProject);

  //   // this.getAllFIRDetails();
  // }

  //#region Global Search

  globalSearch() {
    const tapMap: any = {
      proMat: {
        inprogress: 'tableData1',
        notStarted: 'tableData2',
        completed: 'tableData3'
      },
      otherMat: 'tableData2'
    };
    let key = this.selectedTab === 'proMat'
      ? tapMap[this.selectedTab][this.selectedSubTab]
      : tapMap[this.selectedTab];
    const originalData = (this as any)[key] || [];
    const searchTerm = this.searchQuery?.toLowerCase() || '';

    if (searchTerm) {
      this.currentPage = 1;
      this.currentTableData = originalData.filter((data: any) => {
        return (
          data.grnNo.toString().trim().toLowerCase().includes(searchTerm) ||
          data.supplier.toString().trim().toLowerCase().includes(searchTerm)
        );
      });
    } else {
      this.currentTableData = [...originalData];
    }

    this.count = this.currentTableData.length;
  }

  //#endregion
}


