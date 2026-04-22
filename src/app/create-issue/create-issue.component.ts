import { CommonModule } from '@angular/common';
import { Component, OnInit, TemplateRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { ToastrService } from 'ngx-toastr';
import { NgbModal, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

interface Employee {
  empId: string;
  issueType: string;
  activityID:string;
}

@Component({
  selector: 'app-create-issue',
  standalone: true,
  imports: [CommonModule, FormsModule,NgbTooltipModule],
  templateUrl: './create-issue.component.html',
  styleUrl: './create-issue.component.scss'
})
export class CreateIssueComponent implements OnInit {
  TypeName: string = '';
  Description: string = '';

  empData: Employee[] = [];
  displayedData: Employee[] = [...this.empData];
  searchQuery: string = '';
  sortColumn = 'issueType';
  sortOrder: 'asc' | 'desc' = 'asc';
  currentPage: number = 1;
  pageSize: number = 5;
  totalPages: number = 1;
  editIndex:number=0;
  clickCount: { [key: string]: number } = {}; // Track click count for each column

  constructor(
    private commonService: CommonService,
    private toastr: ToastrService,
    private modalService: NgbModal
  ) { }

  ngOnInit(): void {
    this.getIssues();

  }

  openModal(content: TemplateRef<any>) {
    this.TypeName='';
    this.Description ='';

    this.currentEditId = 0;  // Ensure this is reset for Create mode

    this.modalService.open(content, { centered: true });
  }

  // Get Issues
  count:any;
  getIssues() {
    const params = {};
    this.commonService.getAllIssues(params, Apiendpoint.GetAllIssuesTypes).subscribe(
      (res) => {

        if (res && res.body && res.body.details) {
          this.count=res.body.count;
          this.empData = res.body.details.map((item: any) => ({
            empId: item.id,
            issueType: item.typeName,
          }));

          this.totalPages = Math.ceil(this.empData.length / this.pageSize);
          this.updateDisplayedData();
        }
      },
      (error) => {
        //console.error('Error fetching data:', error);
      }
    );
  }


  // Sorting Function
  sortTable(column: keyof Employee) {
    // If the clicked column is different from the previously sorted column, reset the sorting order.
    if (this.sortColumn !== column) {
      this.sortOrder = 'asc';  // Default sorting order when switching columns
    } else {
      // Toggle sort order when clicking the same column
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    }
  
    // Update the current column being sorted
    this.sortColumn = column;  
  
    this.displayedData.sort((a, b) => {
      let valA = a[column];
      let valB = b[column];
  
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
  
      //console.log('sort order', this.sortOrder);
  
      return this.sortOrder === 'asc'
        ? (valA > valB ? 1 : -1)
        : (valA < valB ? 1 : -1);
    });
  }
  
  


//Search Filter
  // filterTable() {
  //   if (this.searchQuery) {
  //     this.displayedData = this.empData.filter(
  //       (data) =>
  //         data.empId.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
  //         data.issueType.toLowerCase().includes(this.searchQuery.toLowerCase())
  //     );
  //   } else {
  //     this.updateDisplayedData();
  //   }
  // }

  // Update displayed data based on pagination
  updateDisplayedData() {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedData = this.empData.slice(startIndex, endIndex);
    // this.filterTable(); // Apply search filter after pagination update
  }

  // Pagination: Go to next page
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updateDisplayedData();
    }
  }

  // Pagination: Go to previous page
  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updateDisplayedData();
    }
  }

  // Pagination: Set the current page
  setPage(page: number) {
    this.currentPage = page;
    this.updateDisplayedData();
  }

  // Create Issue function
  createIssue() {
    //debugger;
    if (!this.TypeName) {
      this.toastr.warning('Type Name cannot be empty', 'Warning', {
        positionClass: 'toast-top-right',
        timeOut: 3000,
        closeButton: true,
        progressBar: true
      });
      return;
    }

    if ((this.TypeName || this.Description ) && this.currentEditId == 0) {
      //console.log('create',this.currentEditId);
      // Prepare the params object to send to the backend
      const params = {
        TypeName: this.TypeName,
        Description: this.Description
      };
      // Call the API to create an issue
      this.commonService.createIssue(params, Apiendpoint.createIssue).subscribe({
        next: (response) => {
          this.toastr.success('Issue Created Successfully!', 'Success', {
            positionClass: 'toast-top-right',
            timeOut: 3000,
            closeButton: true,
            progressBar: true
          });
          //console.log(response);
          this.getIssues();
        },
        error: (error) => {
          this.toastr.error('Error creating issue', 'Error', {
            positionClass: 'toast-top-right',
            timeOut: 3000,
            closeButton: true,
            progressBar: true
          });
          //console.error(error);
        }
      });
    }else if(this.currentEditId !== 0 && (this.TypeName || this.Description)){
      //console.log('editt');
      this.EditRecord();


    } else {
      this.toastr.warning('Please fill in both TypeName and Issue Description.', 'Warning', {
        positionClass: 'toast-top-right',
        timeOut: 3000,
        closeButton: true,
        progressBar: true
      });
    }
  }



  currentDeleteId: number | null = null;
  selectedIssueType: string = '';
  openDeleteModal(record: any, deleteModal: TemplateRef<any>) {
    this.currentDeleteId = record.empId;
    const issueType = record.issueType;
    //console.log('Record selected for deletion:', record);
    this.modalService.open(deleteModal, { centered: true, backdrop: 'static',keyboard: false  });
    this.selectedIssueType = issueType;
  }


  deleteRecord(modal: any) {
    if (this.currentDeleteId !== null && this.currentDeleteId !== undefined) {
      //console.log('Deleting record with ID:', this.currentDeleteId);

      const params = { id: this.currentDeleteId };

      this.commonService.deleteIssueType(this.currentDeleteId, params, Apiendpoint.deleteIssuesTypes).subscribe({
        next: () => {
          // After deletion, filter out the record from displayedData and empData
          this.empData = this.empData.filter(item => item.empId !== String(this.currentDeleteId));
          this.displayedData = this.displayedData.filter(item => item.empId !== String(this.currentDeleteId));
          this.toastr.success('Record deleted successfully!', 'Success', {
            timeOut: 3000,
            positionClass: 'toast-top-right',
            progressBar: true
          });
          modal.close();  // Close the modal after deletion
          this.getIssues();
        },
        error: (error) => {
          this.toastr.error('Error deleting the record', 'Error', {
            timeOut: 3000,
            positionClass: 'toast-top-right',
            progressBar: true
          });
          //console.error('Error deleting record:', error);
        }
      });
    } else {
      //console.error('Invalid ID for deletion:', this.currentDeleteId);
    }
  }

  currentEditId: number =0;

  openEditModal(record: any, content: TemplateRef<any>) {
    this.editIndex = record.empId;
    //console.log('erse',record);
    this.currentEditId = record.empId; // Ensure empId is being correctly passed
    //console.log('Record selected for deletion:', record);
    this.TypeName = record.issueType;
    this.Description = record.descrition;
    this.modalService.open(content, { centered: true });
  }


  EditRecord() {
    if (this.currentEditId !== null && this.currentEditId !== undefined) {
      //console.log('Deleting record with ID:', this.currentEditId);

      // const params = { id: this.currentDeleteId };
      const params = {
        TypeName: this.TypeName,
        Description: this.Description
      };

      this.commonService.editIssueType(this.currentEditId, params, Apiendpoint.updateIssuesTypes).subscribe({
        next: () => {
          // After deletion, filter out the record from displayedData and empData
          this.empData = this.empData.filter(item => item.empId !== String(this.currentEditId));
          this.displayedData = this.displayedData.filter(item => item.empId !== String(this.currentEditId));
          this.toastr.success('Record edited successfully!', 'Success', {
            timeOut: 3000,
            positionClass: 'toast-top-right',
            progressBar: true
          });
          this.currentEditId = 0;
          this.TypeName ='';
          this.Description ='';
          // modal.close();  // Close the modal after deletion
          this.getIssues();
        },
        error: (error) => {
          this.toastr.error('Error edited the record', 'Error', {
            timeOut: 3000,
            positionClass: 'toast-top-right',
            progressBar: true
          });
          //console.error('Error edited record:', error);
        }
      });
    } else {
      //console.error('Invalid ID for edit:', this.currentEditId);
    }
  }


  removeSpaces(): void {
    this.TypeName = this.TypeName.trimStart();
  }

  isTypeNameValid(): boolean {
    return this.TypeName.trim().length > 0;
  }
}
