import { Component } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Location } from '@angular/common';
import { ApiService } from '../services/api.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-qs-fir-eligible',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './qs-fir-eligible.component.html',
  styleUrl: './qs-fir-eligible.component.scss'
})
export class QsFirEligibleComponent { 
constructor(private commonservice: CommonService,
  private toastr: ToastrService,private apiSer:ApiService, private router:Router,private location: Location) { }
  currentData: any[] = [];
  status = 'i';
  tableData: any[] = [];
  count = 0;
  selectedTab: string = 'i';
  searchQuery: any;
  firDetails: any;
  totalActivities: any;
  sortColumn: string = 'Fir No';
  sortDirection: 'asc' | 'desc' = 'asc';
  selectedProject: any = 'undefined';
  paginatedDetails: any[] = [];
  currentPage: number = 1;
  pageSize: number = 5; // Default entries per page
  pageSizes: number[] = [5, 10, 20, 50];
  roleName:any;
  projectNo:any;
   expandedRows: { [key: string]: boolean } = {};
   expandedRowsAct: { [key: string]: boolean } = {};

  headers: string[] = ['Fir No', 'BOQ​ No​', 'BOQ Description', 'Activity Id','Activity Description', 'Activity Submission Date', 'Status​',
    'Revision No​','QS Status','Action'];

  ngOnInit() {
    this.roleName = sessionStorage.getItem('roleName');

    this.projectNo = sessionStorage.getItem('projectNumber');
    this.firDetails = history.state.firDetails;
    // this.currentTab(this.selectedTab);
    this.getAllFIRDetails();
  }

  getAllFIRDetails() {
    //debugger;
    console.log('filrdeatils',this.firDetails)
    const param = { proNo: this.projectNo, fir:this.firDetails.firno ? this.firDetails.firno  : this.firDetails.referenceNo };
    this.commonservice.getFirCalcEligibility(param, Apiendpoint.MIRFIRQSEligibility).subscribe((res) => {
      console.log('res',res.body.details)
      this.tableData = res.body.details;
      this.firDetails  = this.tableData;
      this.count = res.body.count;
      this.totalActivities  = this.tableData;
      this.currentPage = 1;
      this.updatePaginatedDetails();
    })
  }
  toggleExpand(firNo: any, event: Event): void {
  event.stopPropagation(); // Prevents triggering row click
  this.expandedRows[firNo] = !this.expandedRows[firNo];
}
toggleExpandAct(firNo: any, event: Event): void {
  event.stopPropagation(); // Prevents triggering row click
  this.expandedRowsAct[firNo] = !this.expandedRowsAct[firNo];
}

  currentTab(tabId: any) {
    this.selectedTab = 'i';
    this.selectedTab = tabId;
    if (tabId === 'i' || tabId === 'd' || tabId === 'c' || tabId === 'b' || tabId === 'a') {
      this.status = tabId;
      this.getAllFIRDetails();
    } else {
    }
  }
   goBack() {
    // this.location.back();
    this.router.navigate(['/qs-fir']);
  }

 filterActivities(): void {
  //debugger;
  const searchTerm = this.searchQuery?.toLowerCase().trim() || '';

  if (searchTerm) {
    this.firDetails = this.totalActivities.filter((activity: any) => {
      return (
        activity.referenceNo?.toString().toLowerCase().includes(searchTerm) ||
        activity.revisionNo?.toString().toLowerCase().includes(searchTerm) ||
        activity.boqNo?.toString().toLowerCase().includes(searchTerm) ||
        activity.boqDescription?.toString().toLowerCase().includes(searchTerm) ||
        activity.mirNo?.toString().toLowerCase().includes(searchTerm) ||
        activity.clientApprovalStatus?.toString().toLowerCase().includes(searchTerm) ||
        activity.selectedType?.toString().toLowerCase().includes(searchTerm)
      );
    });
  } else {
    this.firDetails = [...this.totalActivities];
  }

  this.updatePaginatedDetails();
}


  updatePaginatedDetails(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    // this.paginatedDetails = this.firDetails.slice(start, end);
    this.currentData = this.firDetails.slice(start, end); 
    // this.count = this.paginatedDetails.length;
  }

  updatePageSize(size:any): void {
    this.pageSize = size;
    this.currentPage = 1; // Reset to first page
    this.updatePaginatedDetails();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedDetails();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.updatePaginatedDetails();
    }
  }

  setPage(page: number): void {
    this.currentPage = page;
    this.updatePaginatedDetails();
  }

  totalPages(): number {
    if (!this.firDetails || this.firDetails.length === 0) {
      return 1;  // Handle case where there's at least 1 page
    }
    return Math.ceil(this.firDetails.length / this.pageSize);
  }

  projectNumber:any;
  onProjectChange(selectedProject:any){
    // this.status = selectedProject;
    this.getAllFIRDetails();
  }

  sortData(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.firDetails.sort((a: { [x: string]: any; }, b: { [x: string]: any; }) => {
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
  Quntified(item:any,type:any,boq:any){
    debugger;
    if(boq == 'Boq'){
    if(type == 'mir'){
      this.router.navigate(['/mirtaskpage'], { state: { mirDetails: item } });

    }else{
      this.router.navigate(['/firtaskpage'], { state: { firDetails: item } });

    }
    }else{
       const obj = [{
            firid: item.lineNumber,
           currentQty:  0,
           boqno:  item.boqNo,
           projectNo: this.projectNo,
           quantify: true
          }]
          this.apiSer.postApi(obj, Apiendpoint.FIRFIRMIRBOQCalculation).subscribe((res)=>{
        this.toastr.success(res.statusText);
        
      })
    }
   

    // this.router.navigateByUrl('/mirtaskpage');
  }
}
