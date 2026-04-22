import { AfterViewInit, ChangeDetectorRef, Component, HostListener, ViewChild } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HeaderComponent } from '../header/header.component';
import { CommonModule, NgFor } from '@angular/common';
import { NgSelectModule } from '@ng-select/ng-select';
import { DprService } from '../services/dpr.service';
import { Apiendpoint } from '../api/apiendpoint';
import { ApiService } from '../services/api.service';
import { ToastrModule, ToastrService } from 'ngx-toastr';
import { NgbModal, NgbPaginationModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';
import { trigger, transition, style, animate } from '@angular/animations';
import { ActivatedRoute } from '@angular/router';
import { map, Observable, tap } from 'rxjs';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';


@Component({
  selector: 'app-dpr',
  standalone: true,
  imports: [HeaderComponent, CommonModule, FormsModule, ReactiveFormsModule,
    NgSelectModule, NgFor, ToastrModule, NgbTooltipModule, NgbPaginationModule,NgbTooltipModule],
  templateUrl: './dpr.component.html',
  styleUrl: './dpr.component.scss',

  animations: [
    trigger('modalAnimation', [
      transition(':enter', [ // Enter Animation
        style({ opacity: 0, transform: 'scale(0.9)' }), // Start state
        animate('300ms ease-out', style({ opacity: 1, transform: 'scale(1)' })) // End state
      ]),
      transition(':leave', [ // Leave Animation
        animate('200ms ease-in', style({ opacity: 0, transform: 'scale(0.9)' })) // End state
      ])
    ])
  ]
})
export class DprComponent implements AfterViewInit  {
  title = 'TDCM-Web';
  showEmpDetails: boolean = false;
  empDetails: any;
  showDropdown = false;
  isSubmitted = false;
  modalTitle: string = 'Create Task';
  currentPageNumber: number = 1; // Current page for pagination
  itemsPerPage: number = 5; // Default number of items per page
  availablePageSizes: number[] = [5, 10, 25, 50, 100]; // Available page size options

  filteredEmpList: any = [];
  dprForm: FormGroup;
  commentForm!: FormGroup;
  filterForm: FormGroup;
  departmentList: any;
  boqList: any;
  activityList: any;
  filterList: any;
  divisionDeptData: any;
  divDepData: any;
  submittedData: any[] = [];
  getActivityData: any[] = [];
  activityName: any;
  initialSiteEngineerId: string | undefined;
  activeStatusCode: number = 2;
  isModalOpen = false;
  isConfirmModal = false
  modalHeading: string = 'Create Task';
  showFilters = false;
  departList = []; // Your department data
  engineerList = []; // Your engineer data
  empList = [];
  filteredData: any;
  empDetailsForDpr: any;
  empDetailsForFilter: any;
  originalData: any[] = []; // holds the original data for resetting filters
  viewEmployeeDprData: any;
  isViewMode: boolean = false;
  isEditMode: boolean = false;
  getEmpId: any;
  sortColumn: number = 0;  // Default to the first column
  sortDirection: 'asc' | 'desc' = 'asc';  // Default to ascending
  isLoading: boolean = false;
  activityLists: { [key: number]: { activityId: string; activityName: string }[] } = {};
  siteEngineerName: string | null = null;
  pageSizes: number[] = [5, 10, 25, 50, 75, 100];
  pageSize: number = 5; // Default to 5 entries per page
  currentPage: number = 1;
  existingTaskData: any;
  dprWebData: any;
  lineItems: any;
  expandedRows: Set<number> = new Set();
  headerBoqId: any;
  @ViewChild('confirmModal') confirmModal: any;
  lineCount: any;
  selectedDepartment: string = '';
  departmentLoaded: any;
  isDepartmentChanged: boolean = false;
  viewMode = 1;
  selectedItems: any[] = [];
  rejectReason: string = '';
  addComment: string = '';
  recentlyAssignedTaskId: string | null = null;
  selectedFile: File | null = null;

  // ------------------- Dpr Table Headers ------------------- //

  tableHeaders: string[] = ['Site engineer', 'Assigned Date', 'Action'];
  childHeaders: string[] = ['Boq No', 'Activity ID', 'Activity Name', 'Division', 'Description', 'Planned Start'];
  foreCastHeaders: string[] = ['Boq No', 'Activity ID', 'Activity Name', 'Description'];
  approvedTableHeaders: string[] = ['BOQ No', 'Activity ID', 'Activity Name', 'Executed Qty', 'Previous Qty', 'Comments', 'Status', 'Action']
  pendingTableHeaders: string[] = ['BOQ No', 'Activity ID', 'Activity Name', 'Executed Qty', 'Previous Qty', 'Comments', 'Status']
  appRejTableHeaders: string[] = ['BOQ No', 'Activity ID', 'Activity Name', 'Executed Qty', 'Previous Qty', 'Comments', 'Status']
  allList: any;
  pendingList: any;
  approvedList: any;
  rejectedList: any;
  boqId: any;
  getId: any;
  filterApprList: any;
  filterApprId: any;
  globalStatuses: any;
  showChildData: boolean = false;
  switchCase: any;
  dprId: any;
  updatedId: any;
  apprCurrentPageNumber: number = 1;
  allCurrentPageNumber: number = 1;
  pendingCurrentPageNumber: number = 1;
  rejectedCurrentPageNumber: number = 1;
  lineItemId: any;
  newSortColumn: number = -1; // -1 indicates no column is sorted initially
  newSortDirection: 'asc' | 'desc' = 'asc';
  planStartDate: any;
  deletedActivities: any[] = [];
  foreCastData: any;
  maxFormSections = 5;
  creatorName: any;
  activeTab: string = 'all'; // Default to 'all' tab
  isCheckBox: boolean = true
  viewTaskId: any;
  istransferTask:boolean = false;
  transferForm: FormGroup;

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      this.closeModal();
    }
  }

  // Assuming getActivityData is an array of data objects
  constructor(private fb: FormBuilder, private dprService: DprService, private apiService: ApiService, private modalService: NgbModal,
    private toastr: ToastrService, private router: Router, private cdr: ChangeDetectorRef, private route: ActivatedRoute,) {
    this.dprForm = this.fb.group({
      // department: [''],
      siteEngineerId: ['', Validators.required],
      siteEngineerName: ['', { disabled: this.isViewMode }],
      siteEngineers:[''],
      formSections: this.fb.array([this.createFormSection(this.lineItemId)])
    });
    this.transferForm = this.fb.group({
      siteEngineerId: [''],
      siteEngineerName:[''],
      activityId: [''],
      boqId: [''],
      planStartDate:['']
    });

    this.filterForm = this.fb.group({
      // department: [''],
      employeeName: [''] // Control for filter form
    });

    this.commentForm = this.fb.group({
      comments: ['', Validators.required]  // Add the Validators here
    });
  }

  @HostListener('document:click', ['$event'])
  onClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const isDropdownClicked = target.closest('.dropdown');
    const isInputClicked = target.closest('.input-group');

    if (!isDropdownClicked && !isInputClicked) {
      this.showDropdown = false; // Hide the dropdown if clicked outside
      // this.router.navigate(['/dpr'])
    }
  }
  ngAfterViewInit() {
    const btnClose = document.querySelector('.modal-header .btn-close');
    if (btnClose) {
      btnClose.setAttribute('style', 'background-color: red; border: none; color: white;');
    }
  }

  goToList() {
    this.viewMode = 2;
  }

  onPageSizeChange() {
    this.currentPageNumber = 1; // Reset to first page when page size changes
  }

  getMinValue(currentPageNumber: number, itemsPerPage: number, listLength: number): number {
    return Math.min(currentPageNumber * itemsPerPage, listLength);
  }

  ngOnInit(): void {
    this.viewMode = 1
    this.onTabChange(1, '2')
    this.getDepartmentList();
    this.getBoqList();
    this.getAllDprList(1)
    this.sortTable(this.sortColumn);
    this.getDprApproveRejectList(this.getId)
    this.getEmployeeList();

    this.route.queryParams.subscribe(params => {
      const switchCaseParam = params['switchCase'];
      if (switchCaseParam) {
        this.viewMode = parseInt(switchCaseParam, 10);
        this.switchCase = parseInt(switchCaseParam, 10);
      }
    });

    // Subscribe to changes in the department select
    this.dprForm.get('department')?.valueChanges.subscribe((departmentName: string) => {
      if (departmentName) {
        this.getEmployeeList();
      } else {
        this.filteredEmpList = []; // Clear employee list if no department selected
      }
    });
    this.filterForm.get('department')?.valueChanges.subscribe((departmentName: string) => {
      if (departmentName) {
        this.getEmployeeList(); // Fetch engineers based on the selected department
      } else {
        this.filteredEmpList = []; // Clear the employee list if no department is selected
      }
      // Reset the Site Engineer field
      this.filterForm.get('employeeName')?.reset(); // Clear employee selection
      this.empDetailsForFilter = null;
    });

    // Log when siteEngineerId changes
    this.dprForm.get('siteEngineerId')?.valueChanges.subscribe((value: string) => {
      this.filterEmpDetails('dpr'); // You may need to adjust this method if it doesn't relate to the filtered list
    });

    this.filterForm.get('siteEngineerId')?.valueChanges.subscribe((value: string) => {
      this.filterEmpDetails('filter'); // You may need to adjust this method if it doesn't relate to the filtered list
    });

    // Subscribe to department and site engineer changes
    this.dprForm.get('department')?.valueChanges.subscribe((value) => {
      this.toggleBoqAndActivityFields();
    });

    this.dprForm.get('siteEngineerId')?.valueChanges.subscribe((value) => {
      this.toggleBoqAndActivityFields();
    });

    // Disable fields initially
    this.toggleBoqAndActivityFields();
  }

  toggleBoqAndActivityFields() {
    const departmentSelected = this.dprForm.get('department')?.value;
    const siteEngineerSelected = this.dprForm.get('siteEngineerId')?.value;

    const formSections = this.dprForm.get('formSections') as FormArray;

    formSections.controls.forEach((section, index) => {
      if (!siteEngineerSelected) {
        section.get('boqNo')?.disable();
        section.get('activityId')?.disable();
      } else {
        section.get('boqNo')?.enable();
        section.get('activityId')?.enable();
      }
    });
  }
  downloadExcel() {
    // Create an array for the Excel file
    const data = this.formSections.controls.map((section,index) => ({
      SNo:index+1,
      EmployeeId:'',
      EmployeeName:'',
      BOQNo: section.get('boqNo')?.value || '',
      ActivityId: section.get('activityId')?.value || '',
    }));

    // Convert data to worksheet
    const worksheet = XLSX.utils.json_to_sheet(data);

    // Create a workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

    // Write the workbook and trigger the download
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'Download.xlsx');
  }

  handleSubmenuClick(index: number): void {
    //console.log('Submenu clicked with index:', index);
  }

  openConfirmModal() {

    const siteEngineerId = this.dprForm.get('siteEngineerId');
    const siteEngineerName = this.dprForm.get('siteEngineerName');
    const siteEngineerChanged = siteEngineerName !== this.siteEngineerName;
    if(siteEngineerChanged){
      this.istransferTask = true;
    }

    // if (!siteEngineerId || !siteEngineerId.valid) {
    //   this.toastr.error('Site Engineer is required.', 'Error', {
    //     timeOut: 2000,
    //     extendedTimeOut: 1000,
    //   });
    //   siteEngineerId?.markAsTouched();
    //   return;
    // }
    const modalRef = this.modalService.open(this.confirmModal);
  }

  openModal() {
    this.isModalOpen = true;
  }
  closeModal() {
    this.isModalOpen = false;
    this.isViewMode = false;
    this.isEditMode = false;
    this.istransferTask = false;
    window.location.reload();
    this.dprForm.reset();
  }

  toggleFilters() {
    this.showFilters = !this.showFilters;
  }
  transferTask(activityData:any){
    //console.log('transfer task',activityData);

    const data = activityData.boqActivityListLineDto_Response[0];
    const formattedDate = data?.plannedStart
    ? new Date(data.plannedStart).toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

    this.transferForm.patchValue({
      siteEngineerName: activityData.employeeName,
      siteEngineerId:data?.assignId,
      activityId: data?.activityId,
      boqId: data?.boqNo,
      planStartDate:formattedDate?formattedDate:activityData.createdDate

    });
    this.transferForm.get('siteEngineerId')?.disable();
    this.transferForm.get('activityId')?.disable();
    this.transferForm.get('boqId')?.disable();
    this.transferForm.get('planStartDate')?.disable();
    this.istransferTask = true;
    this.openModal();
  }
  selectEmptransfer(emp: any) {
    //console.log('empddd',emp);
    this.transferForm.patchValue({
      siteEngineerId: emp.empId,
      siteEngineerName: emp.empName,
    });
    this.showDropdown = false;
  }

  onSubmit(type: string) {
//debugger;
    if (type === 'assign') {
      if (this.dprForm.valid) {
        const formSectionsArray = this.dprForm.get('formSections') as FormArray;
        const activities = formSectionsArray.controls.map((section, index) => {
          const boqNo = section.get('boqNo')?.value;
          const activityId = section.get('activityId')?.value;

          // Check for required fields
          if (!boqNo || !activityId) {
            if (!boqNo) {
              this.toastr.error('BOQ No is required for all activities.');
            }
            if (!activityId) {
              this.toastr.error('Activity ID is required for all activities.');
            }
            return null;
          }

          // Store recently assigned task ID
          return {
            boqNo,
            activityId,
            activityName: this.activityName || '',
            description: section.get('description')?.value || '',
            division: section.get('division')?.value || '',
            // createdDate: '2024-11-25T12:12:45.516Z',
            createdDate: new Date().toISOString,
          };
        }).filter(activity => activity !== null);

        if (activities.length > 0) {

          const requestBody = {
            // department: this.dprForm.get('department')?.value,
            siteEngineerEmpId: String(this.dprForm.get('siteEngineerId')?.value),
            activities: activities,
            // selectedFile:this.selectedFile
          };
          // const requestBody = new FormData(); // Use FormData instead of a plain object
          // requestBody.append('department', this.dprForm.get('department')?.value);
          // requestBody.append('siteEngineerEmpId', String(this.dprForm.get('siteEngineerId')?.value));
          // requestBody.append('activities', JSON.stringify(activities));
          // if (this.selectedFile) {
          //   requestBody.append('file', this.selectedFile);
          // }
          //console.log('res',requestBody);
          this.dprService.postAssignBOQActivities(requestBody, Apiendpoint.postAssignBOQActivities).subscribe({
            next: (response) => {
              // Save recently assigned task ID
              // if(this.selectedFile){
              //   //console.log('form',this.selectedFile)
              //   const formData = new FormData();
              //   formData.append('file', this.selectedFile); // Append the file to FormData

              //   this.dprService.bulkUpload(formData, Apiendpoint.bulkUpload).subscribe({
              //     next: (res) => {
              //       //console.log('Response:', res);
              //     },
              //     error: (error) => {
              //       //console.log('Error:', error);
              //     },
              //   });
              // }

              this.submittedData.push(requestBody);
              this.toastr.success(`Activity Assigned for ${this.siteEngineerName}`, 'Success', {
                timeOut: 2000,
                extendedTimeOut: 1000,
              });

              setTimeout(() => {
                this.closeModal();
              }, 1000);
              this.dprForm.reset();
              this.empDetailsForDpr.reset();
              this.formSections.clear();
              // this.addFormSection();
            },
            error: (error) => {
              this.toastr.error(error.message || 'Submission failed.');
            }
          });

        }
      } else {
        this.toastr.error('Kindly complete all mandatory fields.', 'Mandatory', {
          timeOut: 2000,
          extendedTimeOut: 1000,
        });
        this.dprForm.markAllAsTouched();
      }
    } else if (type === 'edit') {

      // Edit Task logic
      if (this.dprForm.valid) {
        const formSectionsArray = this.dprForm.get('formSections') as FormArray;

        // Map form sections to activities (only non-deleted)
        const activities = formSectionsArray.controls.map((section, index) => {
          const lineItemId = section.get('lineItemId')?.value;
          const boqNo = section.get('boqNo')?.value;
          const activityId = section.get('activityId')?.value;

          // Ensure BOQ No and Activity ID are valid
          if (!boqNo || !activityId) {
            if (!boqNo) {
              this.toastr.error('BOQ No is required for all activities.');
            }
            if (!activityId) {
              this.toastr.error('Activity ID is required for all activities.');
            }
            return null; // Skip this section if there's an invalid BOQ No or Activity ID
          }

          return {
            id: lineItemId,  // Make sure this is unique for each section
            boqActivityId: this.boqId,
            boQNumber: boqNo,
            activityId,
            description: section.get('description')?.value || '',
            division: section.get('division')?.value || '',
            isDelete: false
          };
        }).filter(activity => activity !== null); // Remove null entries

        // Combine active and deleted activities
        const completeActivities = [
          ...activities,
          ...this.deletedActivities.map((deletedItem) => ({
            ...deletedItem,
            isDelete: true
          }))
        ];

        const currentSiteEngineerId = this.dprForm.get('siteEngineerId')?.value;

        const requestBody = {
          id: this.headerBoqId,
          // department: this.dprForm.get('department')?.value,
          departmentChangeReason: this.addComment || '',
          siteEngineerEmpId: String(this.dprForm.get('siteEngineerId')?.value),
          activity_LineUpdate_DTO: completeActivities,
        };

        // Make the API request to update the activities
        this.dprService.updateAssignedActivity(requestBody, Apiendpoint.updateAllActivity).subscribe({
          next: (response) => {
            // Handle successful response
            this.isLoading = true;
            setTimeout(() => {
              this.closeModal();
            }, 2000);
            this.isLoading = false;
            this.toastr.success(`Updated successfully for ${this.siteEngineerName}`, 'Success', {
              timeOut: 2000,
              extendedTimeOut: 1000,
            });
            this.dprForm.reset();
            this.formSections.clear();
          },
          error: (error) => {
            // Handle error response
            this.toastr.error(error.message || 'Update failed.');
          }
        });
      }else {
        this.toastr.error('Please fill in all required fields.');
        this.dprForm.markAllAsTouched(); // Mark all fields as touched to trigger validation
        this.commentForm.markAllAsTouched();
      }
    }
  }
  submitTransfer(){
    if (this.transferForm.valid) {
      const formData = this.transferForm.getRawValue(); // Includes disabled fields
      //console.log('Form Data:', formData);
      const requestBody = {
        id: this.headerBoqId,
        // department: this.dprForm.get('department')?.value,
        departmentChangeReason: this.addComment || '',
        siteEngineerEmpId: String(this.dprForm.get('siteEngineerId')?.value),
        activity_LineUpdate_DTO: '',
      };

      this.dprService.updateAssignedActivity(requestBody, Apiendpoint.updateAllActivity).subscribe({
        next: (response) => {
          // Handle successful response
          this.isLoading = true;
          setTimeout(() => {
            this.closeModal();
          }, 2000);
          this.isLoading = false;
          this.toastr.success(`Updated successfully for ${this.siteEngineerName}`, 'Success', {
            timeOut: 2000,
            extendedTimeOut: 1000,
          });
          this.dprForm.reset();
          this.formSections.clear();
        },
        error: (error) => {
          // Handle error response
          this.toastr.error(error.message || 'Update failed.');
        }
      });


    } else {
      //console.error('Form is invalid');
    }
  }

  filterEmpDetails(event: any): void {

    const searchTerm = event.target?.value?.toLowerCase();

    // Ensure empList and siteEngineerName are ready
    if (!this.empList || this.empList.length === 0) {
      //console.log('empList is not loaded yet');
      return;
    }
    if (this.istransferTask && !this.siteEngineerName) {
      //console.log('siteEngineerName is not defined yet');
      return;
    }

    if (!this.istransferTask) {
      if (searchTerm) {
        this.filteredEmpList = this.empList.filter((emp: any) =>
          emp.engFullNameTdc.toLowerCase().includes(searchTerm) // Case-insensitive search
        );
      } else {
        this.filteredEmpList = [...this.empList];
      }
      //console.log('Filtered list (non-transfer task):', this.filteredEmpList);
    } else {
      // Filter out the existing siteEngineerName
      this.filteredEmpList = this.empList.filter((emp: any) =>
        emp.empName.toLowerCase().trim() !== this.siteEngineerName?.toLowerCase().trim()
      );
      //console.log('Filtered list (transfer task):', this.filteredEmpList);
    }

    this.showDropdown = this.filteredEmpList.length > 0;
    //console.log('Dropdown visibility:', this.showDropdown);
  }


  hideDropdown(): void {
    setTimeout(() => {
      this.showDropdown = false; // Hide dropdown after a short delay to allow click selection
    }, 200);
  }

  // Method to create a new form section
  createFormSection(lineItemId: number = 0): FormGroup {
    return this.fb.group({
      boqNo: [{ value: '', disabled: this.isViewMode }, Validators.required],
      activityId: ['', Validators.required],
      viewActivityId: [{ value: '', disabled: true }],
      description: [{ value: '', disabled: true }],
      division: [{ value: '', disabled: true }],
      createdDate: [{ value: '', disabled: true }],
      lineItemId: [lineItemId],
      siteEngineerId: [{ value: '', disabled: this.isViewMode }],
      siteEngineerName: [{ value: '', disabled: this.isViewMode }],
    });
  }

  // Getter for form sections
  get formSections(): FormArray {
    return this.dprForm.get('formSections') as FormArray;
  }

  // -------------- Get Department List --------------//
  getDepartmentList(): void {
    this.dprService.getDprDepApi(Apiendpoint.getDepartmentList).subscribe({
      next: (data: any) => {
        // Filter out departments with null, undefined, or empty departmentName
        this.departmentList = data.body[0].details.filter((department: any) => department.departmentName);
      },
      error: (error) =>{} //console.error('Error fetching departments:', error)
    });
  }

  // Assuming getEmployeeList is already fetching and setting the employee list
  getEmployeeList(): void {
    const PersonNumberTdc = sessionStorage.getItem('loggedInUser');
    const params = { PersonNumberTdc };
    this.dprService.getSiteEngineerApi(params, Apiendpoint.getEngineerEmpId).subscribe({
      next: (data: any) => {
        //console.log('deed',data)
        this.empList = data.body.details;
        //console.log('deed',this.empList)
        this.filteredEmpList = this.empList; // Populate initial list
      },
      error: (error) =>{} //console.error('Error fetching engineers:', error)
    });
  }

  // onDepartmentChange(event: Event): void {

  //   this.dprForm.get('siteEngineerName')?.reset();
  //   this.dprForm.get('siteEngineerId')?.reset();
  //   const selectedDepartment = (event.target as HTMLSelectElement).value;
  //   this.selectedDepartment = selectedDepartment;
  //   this.isDepartmentChanged = true;
  //   // Temporarily disable validation while resetting the form
  //   this.dprForm.get('siteEngineerId')?.patchValue('', { emitEvent: false });
  //   this.filteredEmpList = [];

  //   // Trigger validation update without emitting the value change event
  //   this.dprForm.get('siteEngineerId')?.updateValueAndValidity({ emitEvent: false });

  //   // Fetch the new employee list based on the selected department
  //   if (selectedDepartment) {
  //     this.getEmployeeList();
  //   }
  // }

  selectEmp(emp: any): void {

    //console.log('emp',emp);
    this.dprForm.patchValue({
      siteEngineerId: emp.empId,
      siteEngineerName: emp.empName
    });
    this.siteEngineerName = emp.empName;
    this.empDetailsForDpr = emp;
    //console.log('person',this.empDetailsForDpr)
    this.showDropdown = false;
  }

  selectEmpForFilter(emp: any) {

    this.empDetailsForFilter = emp;
    //console.log('empdetails',this.empDetailsForFilter)
    this.filterForm.get('employeeName')?.setValue(emp.empName);
    this.showDropdown = false;
  }

  // Show dropdown with filtered engineers
  searchEmpDetails(): void {
    this.dprForm.get('siteEngineerId')?.setValue('')
      this.getEmployeeList(); // Fetches the list from API

  }

  // Add a new section to the form
  addFormSection(): void {
    if (this.formSections.length < 5) {
      this.formSections.push(this.createFormSection());
    } else {
      //console.log('Maximum of 5 form sections allowed');
    }
  }

  // Function to remove a section and mark it for deletion
  removeFormSection(index: number): void {
    if (this.formSections.length > 1) {
      // Capture the ID of the item being deleted
      const lineItemId = this.formSections.at(index).get('lineItemId')?.value;

      // Only mark as deleted if there's a valid ID (i.e., it's not a new entry)
      if (lineItemId && lineItemId !== 0) {
        this.deletedActivities.push({
          id: lineItemId,
          boqActivityId: this.boqId,
          isDelete: true
        });
      }

      // Remove the form section from the UI
      this.formSections.removeAt(index);
      this.cdr.detectChanges();
    }
  }



  // -------------- Get BOQ List --------------//

  getBoqList() {
    this.apiService.getApi({}, Apiendpoint.getallBOQ).subscribe({
      next: (res) => {
        this.boqList = res.body[0].details;
      },
      error: (error) =>{} //console.error('Error fetching BOQ List:', error)
    });

    this.formSections.controls.forEach((section, index) => {
      section.get('boqNo')?.valueChanges.subscribe((selectedBoqId) => {
        if (selectedBoqId) {
          // this.loadActivityIds(selectedBoqId, index);
        } else {
          section.get('activityList')?.setValue([]); // Clear the activity list for the specific section
          section.get('activityId')?.setValue('');   // Reset the activity ID field
        }
      });
    });
  }

  onBoqChange(index: number) {

    const selectedBoqName = this.formSections.at(index).get('boqNo')?.value;
    if (selectedBoqName) {
      this.loadActivityIds(selectedBoqName, index);
    } else {
      this.activityList = [];
    }
  }


  formatDate(dateString: string): string {
    if (!dateString) {
      return ''; // Return empty string if the input dateString is undefined or empty
    }
    const dateParts = dateString.split(' ');
    if (dateParts.length < 2) {
      return ''; // If the split does not result in both date and time, return empty string
    }
    const date = dateParts[0];
    const time = dateParts[1];
    const [day, month, year] = date.split('-');
    if (!day || !month || !year) {
      return ''; // Return empty string if date parts are missing
    }
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    const monthName = months[parseInt(month, 10) - 1];
    if (!monthName) {
      return ''; // Return empty string if invalid month
    }
    return `${day} ${monthName} ${year}`;
  }

  // -------------- Get Activity ID List --------------//

  loadActivityIds(boqName: string, index: number, selectedActivityId: string | null = null, selectedActivityName: string | null = null) {
    const params = { BoqNo: boqName };
    this.apiService.getApi(params, Apiendpoint.EmployeeGetAllActivityId).subscribe({
      next: (res) => {
        const activities = res.body.details.filter((activity: { activityId: any; activityName: any; }) => {
          return activity.activityId && activity.activityName;
        });      
        this.activityLists[index] = activities;

        if (activities.length === 0) {
          this.showNoActivityPopup(index); // Show toastr and reset field
        } else {
          const planStartDate = res.body[0]?.details[0]?.planStart;
          const formattedDate = this.formatDate(planStartDate);
          this.planStartDate = planStartDate;
          this.formSections.at(index).get('createdDate')?.setValue(formattedDate);

          if (selectedActivityId != null) {
            this.activityLists[index].push({
              activityId: selectedActivityId!,
              activityName: selectedActivityName!,
            });
          }
        }
      },
      error: (error) => {
        if (error.status === 404) {
          this.showNoActivityPopup(index);
        } else {
          //console.error('Error loading activity list:', error);
        }
      }
    });
  }

  showNoActivityPopup(index: number) {
    //console.log('index',index);
    this.toastr.warning('The chosen BOQ No does not have an activity ID.Please choose another', 'No Activities Found');
    this.formSections.at(index).get('boqNo')?.reset();
    // this.formSections.at(index).get('activityId')?.reset();
  }


  onActivityIdChange(index: number) {
    const selectedBoqNo = this.formSections.at(index).get('boqNo')?.value;
    const selectedActivityId = this.formSections.at(index).get('activityId')?.value;

    if (selectedBoqNo && selectedActivityId) {
      this.getDivisonDept(selectedBoqNo, selectedActivityId, index);
    }
  }


  // -------------- Get Description and Division --------------//

  getDivisonDept(boqNo: string, activityId: number, index: number) {
    const params = { ActivityID: activityId };

    this.dprService.getDivisionDeptApi(boqNo, params, Apiendpoint.getDivisonDept).subscribe({
      next: (res) => {
        const details = res.body?.[0]?.details;
        if (details && details.length > 0) {
          this.divDepData = details[0];

          this.formSections.at(index).patchValue({
            division: this.divDepData.division || '',
            description: this.divDepData.description || ''
          });
        } else {
          //console.warn('No division or department data found');
        }
      },
      error: (error) => {
        //console.error('Error fetching division department:', error);
      }
    });
  }

  onTabChange(statusCode: number, tabId: any) {
    this.activeStatusCode = statusCode;
    //console.log('status code',this.activeStatusCode);
    // Clear expanded states before loading new data
    if (this.dprWebData) {
      this.dprWebData.forEach((activity: any) => activity.expanded = false);
    }
    this.getAllDprList(statusCode);
    this.cdr.detectChanges();
  }

  // -------------- Get DPR List --------------//

  getAllDprList(statusCode: number) {
    this.isLoading = true;
    this.dprService.getAllDprActivityList(statusCode, Apiendpoint.getAssignedActivityList).subscribe(response => {
      //console.log('completec',response);
      this.isLoading = false;
      this.dprWebData = response.body.details;
      this.foreCastData = response.body.details[0]?.boqActivityListLineDto_Response || [];
      //console.log('forecasr',this.foreCastData);
      this.lineItems = this.dprWebData.flatMap((item: any) => item.boqActivityListLineDto_Response);
      this.applyFilter();
    })
  }

  applyFilter() {
    const { department, employeeName } = this.filterForm.value;

    this.getActivityData = this.dprWebData.filter((activity: any) => {
      // Ensure department and employeeName are not null/undefined before calling trim()
      const matchesDepartment = department ?
        (activity.department?.trim() === department.trim()) : true;

      const matchesEmployee = employeeName ?
        (activity.employeeName?.trim().toLowerCase() === employeeName.trim().toLowerCase()) : true;

      return matchesDepartment && matchesEmployee;
    });

    if (this.getActivityData.length === 0) {
    }
  }

  // filterTableData() {
  //   this.applyFilter();
  // }

  filterTableData(): void {
    this.removeGlowClass();

    let hasError = false;

    // Check department
    if (!this.filterForm.value.department) {
      document.querySelector('select[formControlName="department"]');
      hasError = true;
    }

    // if (!this.filterForm.value.department) {
    //   document.querySelector('select[formControlName="department"]')?.classList.add('is-invalid');
    //   hasError = true;
    // }

    if (hasError) {
      this.toastr.warning('Please select the depeartment field', 'Missing Information', {
        positionClass: 'toast-top-center',
        timeOut: 3000
      });
      return; // Stop execution if validation fails
    }

    this.applyFilter();
  }

  removeGlowClass(): void {
    document.querySelectorAll('.is-invalid').forEach((el) => {
      el.classList.remove('is-invalid');
    });
  }

  resetFilterForm() {
    window.location.reload();
    this.filterForm.reset({
      department: '',
      employeeName: ''
    });
    this.filteredEmpList = [];
    this.showDropdown = false;
    this.getAllDprList(1)
  }

//   viewEmployeeData(boqHeaderId: any, type: any) {

//     this.viewTaskId = boqHeaderId
//     if (type === 'view') {
//       this.isViewMode = true;
//     } else if(type === 'Transfer'){
//       this.istransferTask = true;
//       this.isViewMode = false;
//       this.isEditMode = false;
//       //console.log('trfsfssac');
//     }else {
//       this.isEditMode = true;
//     }
//     this.dprService.getViewActivity(boqHeaderId, Apiendpoint.getViewAllActivity).subscribe(response => {
//       this.isLoading = true
//       const details = response.body.details[0];

//       this.lineItemId = details.assignedBOQActivityLines[0].id
//       this.boqId = details.assignedBOQActivityLines[0].boqActivityId
//       this.departmentLoaded = details.department
//       this.lineCount = details.assignedBOQActivityLinesCount;
//       this.headerBoqId = details.id
//       const assignedLines = details.assignedBOQActivityLines;
//       this.siteEngineerName = details.siteEngineerName;
//       this.initialSiteEngineerId = details.siteEngineerName;
//       //console.log('sitee',this.siteEngineerName);
//       // Set the form fields based on the mode (View/Edit)
//       if (this.isViewMode) {
//         // this.dprForm.get('department')?.disable();
//         this.dprForm.get('siteEngineerId')?.disable();
//         this.dprForm.get('siteEngineerName')?.disable();
//       } else if(this.istransferTask){
//         this.dprForm.get('siteEngineerId')?.enable();
//         this.dprForm.get('siteEngineerName')?.enable();
//       }else {
//         this.getEmployeeList();
//         // this.dprForm.get('department')?.enable();
//         this.dprForm.get('siteEngineerName')?.disable();
//         this.dprForm.get('siteEngineerId')?.disable();
//       }

//       // Set the siteEngineerName for the input field
//       this.siteEngineerName = details.siteEngineerName;
//       this.empDetailsForDpr = {
//         empName:details.siteEngineerName,
//         empId:details.siteEngineerId
//       }
//       if(this.istransferTask){
// //console.log('emp',this.empList);
//         this.filteredEmpList = this.empList.filter((emp:any) =>
//           emp.empName.toLowerCase() !== this.siteEngineerName?.toLowerCase()
//         );
//         //console.log('filtrer',this.filteredEmpList);
//       }
// //console.log('view employee',this.empDetailsForDpr)
//       // this.empDetailsForDpr = {
//       //   personNumberTdc: details.siteEngineerId,
//       //   engFullNameTdc: details.siteEngineerName,
//       //   positionEmd: details.siteEngineerRole
//       // };

//       // Patch the department and site engineer data
//       this.dprForm.patchValue({
//         // department: details.department,
//         siteEngineerId: details.siteEngineerId,  // Hidden field with ID
//         siteEngineerName: details.siteEngineerName,  // Display field with name
//       },{ emitEvent: false });

//       this.siteEngineerName = details.siteEngineerName;

// //console.log('ssdsdsds',this.siteEngineerName);
//       this.cdr.detectChanges();

//       // Clear and populate formSections with multiple child items
//       const formSectionsArray = this.dprForm.get('formSections') as FormArray;

//       formSectionsArray.clear();

//       // Iterate over each item in the assignedBOQActivityLines array
//       assignedLines.forEach((line: any, index: number) => {
//         const sectionFormGroup = this.createFormSection(this.lineItemId);

//         // Patch the form group with the correct data for each child
//         sectionFormGroup.patchValue({
//           boqNo: line.boqNumber,
//           viewActivityId: line.activityId,
//           activityId: line.activityId,
//           description: line.description,
//           division: line.division
//         });

//         // Check if the first child is correctly patched
//         if (index === 0) {
//           // Now call loadActivityIds for the first child (make sure it doesn't overwrite activityId)
//           this.loadActivityIds(line.boqNumber, 0, line.activityId, line.description);
//         } else {
//           // For subsequent children, load activity IDs as needed
//           this.loadActivityIds(line.boqNumber, index, line.activityId, line.description);
//         }

//         // Push the new form group to formSections
//         formSectionsArray.push(sectionFormGroup);
//       });

//       this.cdr.detectChanges(); // Ensure UI updates
//       this.openModal();
//       this.showDropdown = false;
//     }, error => {
//       //console.error('Error fetching activity data:', error);
//     });
//   }

viewEmployeeData(boqHeaderId: any, type: any) {
  //console.log('boqhbwqf3e',boqHeaderId);
  this.viewTaskId = boqHeaderId;
  if (type === 'view') {
    this.isViewMode = true;
  } else if (type === 'Transfer') {
    this.istransferTask = true;
    this.isViewMode = false;
    this.isEditMode = false;
    //console.log('Transfer task mode activated');
  } else {
    this.isEditMode = true;
  }

  this.dprService.getViewActivity(boqHeaderId, Apiendpoint.getViewAllActivity).subscribe(response => {
    this.isLoading = true;
    const details = response.body.details[0];
      //console.log('Full API response:', response.body); // Inspect full response

    // Log response to inspect the structure
    //console.log('API Response details:', response.body.details);

    // Check if 'assignedBOQActivityLines' is valid before accessing
    if (details && details.assignedBOQActivityLines && details.assignedBOQActivityLines.length > 0) {
      this.lineItemId = details.assignedBOQActivityLines[0].id;
      this.boqId = details.assignedBOQActivityLines[0].boqActivityId;
      this.departmentLoaded = details.department;
      this.lineCount = details.assignedBOQActivityLinesCount;
      this.headerBoqId = details.id;
      const assignedLines = details.assignedBOQActivityLines;
      this.siteEngineerName = details.siteEngineerName;
      this.initialSiteEngineerId = details.siteEngineerName;
      //console.log('Site Engineer Name:', this.siteEngineerName);

      // Set the form fields based on the mode (View/Edit)
      if (this.isViewMode) {
        this.dprForm.get('siteEngineerId')?.disable();
        this.dprForm.get('siteEngineerName')?.disable();
      } else if (this.istransferTask) {
        this.dprForm.get('siteEngineerId')?.enable();
        this.dprForm.get('siteEngineerName')?.enable();
      } else {
        this.getEmployeeList();
        this.dprForm.get('siteEngineerName')?.disable();
        this.dprForm.get('siteEngineerId')?.disable();
      }

      // Set the siteEngineerName for the input field
      this.siteEngineerName = details.siteEngineerName;
      this.empDetailsForDpr = {
        empName: details.siteEngineerName,
        empId: details.siteEngineerId
      };

      if (this.istransferTask) {
        //console.log('Employee List:', this.empList);
        this.filteredEmpList = this.empList.filter((emp: any) =>
          emp.empName.toLowerCase() !== this.siteEngineerName?.toLowerCase()
        );
        //console.log('Filtered Employee List:', this.filteredEmpList);
      }

      //console.log('Employee Details:', this.empDetailsForDpr);

      // Patch the department and site engineer data
      this.dprForm.patchValue({
        siteEngineerId: details.siteEngineerId,  // Hidden field with ID
        siteEngineerName: details.siteEngineerName,  // Display field with name
      }, { emitEvent: false });

      this.siteEngineerName = details.siteEngineerName;
      //console.log('Site Engineer Name after patching:', this.siteEngineerName);
      this.cdr.detectChanges();

      // Clear and populate formSections with multiple child items
      const formSectionsArray = this.dprForm.get('formSections') as FormArray;
      formSectionsArray.clear();

      // Iterate over each item in the assignedBOQActivityLines array
      assignedLines.forEach((line: any, index: number) => {
        const sectionFormGroup = this.createFormSection(this.lineItemId);

        // Patch the form group with the correct data for each child
        sectionFormGroup.patchValue({
          boqNo: line.boqNumber,
          viewActivityId: line.activityId,
          activityId: line.activityId,
          description: line.description,
          division: line.division
        });

        // Check if the first child is correctly patched
        if (index === 0) {
          // Now call loadActivityIds for the first child (make sure it doesn't overwrite activityId)
          this.loadActivityIds(line.boqNumber, 0, line.activityId, line.description);
        } else {
          // For subsequent children, load activity IDs as needed
          this.loadActivityIds(line.boqNumber, index, line.activityId, line.description);
        }

        // Push the new form group to formSections
        formSectionsArray.push(sectionFormGroup);
      });

      this.cdr.detectChanges(); // Ensure UI updates
      this.openModal();
      this.showDropdown = false;
    } else {
      //console.error('assignedBOQActivityLines is missing or empty');
      // Handle the case when the data is missing or empty
      // For example, show a message or disable related form fields
    }
  }, error => {
    //console.error('Error fetching activity data:', error);
  });
}


  getPaginatedData(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.getActivityData.slice(startIndex, endIndex);
  }


  onFileChange(event: any): void {
    const file = event.target.files[0];

    if (file) {
      const allowedExtensions = ['xls', 'xlsx'];
      const fileExtension = file.name.split('.').pop().toLowerCase();

      if (!allowedExtensions.includes(fileExtension)) {
        //console.error('Invalid file type. Only .xls and .xlsx are allowed.');
        this.selectedFile = null;
        return;
      }

      this.selectedFile = file;
    } else {
      this.selectedFile = null;
    }
  }


  toggleExpand(index: number): void {
    const actualIndex = (this.currentPage - 1) * this.pageSize + index;
    //console.log(this.getActivityData[actualIndex].boqActivityListLineDto_Response);
    // Toggle the expanded state for the specific row
    this.getActivityData[actualIndex].expanded = !this.getActivityData[actualIndex].expanded;
    //console.log('Expanded state for row', actualIndex, this.getActivityData[actualIndex].expanded);
  }


  updatePageSize(): void {
    this.currentPage = 1; // Reset to the first page whenever page size changes
  }

  // Functions to handle pagination
  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
    }
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  setPage(page: number): void {
    this.currentPage = page;
  }

  totalPages(): number {
    return Math.ceil(this.getActivityData.length / this.pageSize);
  }

  onRowSelect(activityData: any) {
    //console.log(activityData)
    if (activityData.selected) {
      this.selectedItems.push(activityData); // Add selected item to the array
    } else {
      const index = this.selectedItems.indexOf(activityData);
      if (index > -1) {
        this.selectedItems.splice(index, 1); // Remove item if deselected
      }
    }
  }

  selectAll(event: any) {
    const isChecked = event.target.checked;
    if (this.activeStatusCode === 3) {
      this.foreCastData.forEach((activity: any) => {
        activity.selected = isChecked
        if (activity.selected) {
          this.selectedItems.push(activity)
        }
      })
    }
    this.getActivityData.forEach(activity => {
      activity.selected = isChecked;
      if (activity.selected) {
        this.selectedItems.push(activity);
      }
    });
    // this.selectedItems.push(this.getActivityData);
  }

  apprSelectAll(event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    this.allList.forEach((item: any) => (item.isSelected = isChecked));
  }

  apprRowSelect(data: any): void {
    this.creatorName = data.creatorName;
  }

  isAnyCheckboxSelected(): boolean {
    return this.allList.some((item: any) => item.isSelected);
  }

  exportToExcel(): void {
    const selectedData = this.allList.filter((item: any) => item.isSelected);

    let exportFileName = this.creatorName

    const isAllSelected = this.allList.every((item: any) => item.isSelected);
    const fileName = isAllSelected ? 'ALL.xlsx' : `${exportFileName}`;

    if (selectedData.length === 0) {
      alert('Please select at least one row to export.');
      return;
    }

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(selectedData);
    const workbook: XLSX.WorkBook = {
      Sheets: { 'data': worksheet },
      SheetNames: ['data']
    };

    // Export the file
    XLSX.writeFile(workbook, `${fileName}.xlsx`);

    // Uncheck all checkboxes after export
    this.allList.forEach((item: any) => item.isSelected = false);

    // Uncheck the "select all" checkbox
    const selectAllCheckbox = document.querySelector('input[type="checkbox"]');
    if (selectAllCheckbox) {
      (selectAllCheckbox as HTMLInputElement).checked = false;
    }

  }



  // Method to get selected IDs (useful if you want to process selected items)
  getSelectedIds(): any[] {
    const selectedId = this.getActivityData
      .filter(activity => activity.selected)
      .map(activity => activity.assignId);
    //console.log('selected Data', selectedId);
    return this.getActivityData
      .filter(activity => activity.selected)
      .map(activity => activity.assignId);
  }

  sortTable(columnIndex: number) {
    // Prevent sorting for the "Action" column (assuming it's the last column)
    const actionColumnIndex = this.tableHeaders.length - 1; // Adjust the index if needed
    if (columnIndex === actionColumnIndex) {
      return; // Exit without sorting
    }

    if (this.sortColumn === columnIndex) {
      // Toggle the sort direction
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // Set the new column and default to ascending
      this.sortColumn = columnIndex;
      this.sortDirection = 'asc';
    }

    // Sorting logic
    this.getActivityData.sort((a, b) => {
      const valueA = Object.values(a)[columnIndex];
      const valueB = Object.values(b)[columnIndex];

      if (valueA == null) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueB == null) return this.sortDirection === 'asc' ? 1 : -1;

      let comparison = 0;
      if (typeof valueA === 'string' && typeof valueB === 'string') {
        comparison = valueA.localeCompare(valueB);
      } else if (typeof valueA === 'number' && typeof valueB === 'number') {
        comparison = valueA - valueB;
      } else if (valueA instanceof Date && valueB instanceof Date) {
        comparison = valueA.getTime() - valueB.getTime();
      }

      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
  }


  isAnySelected(): boolean {
    // If we are in the Forecast tab, check if any checkbox in foreCastData is selected
    if (this.activeStatusCode === 3) {
      return this.foreCastData.some((activityData: any) => activityData.selected);
    }

    // Default: check if any checkbox in the paginated data is selected
    return this.getPaginatedData().some(activityData => activityData.selected);
  }

  // ------------------------------------- Get Dpr Approval & Rejected List ------------------------------------- //

  getDprApproveRejectList(id: any) {
    this.dprService.getApprovedRejectedList(Apiendpoint.approvedRejectedList, 0).subscribe({
      next: (response: any) => {
        this.allList = response.body.details;
        //console.log(this.allList)

        // Filter the data based on `id`
        this.filterApprId = this.allList.filter((item: any) => item.id === id);
        this.globalStatuses = this.filterApprId.map((item: any) => item.status);
        this.splitDataByStatus();
      },
      error: (error) => {
        //console.error('Error fetching data:', error);
      }
    });
  }

  getStatusClass(status: number): string {
    switch (status) {
      case 1:
        return 'pending';   // Blue dot for Pending
      case 2:
        return 'approved';  // Green dot for Approved
      case 3:
        return 'rejected';  // Red dot for Rejected
      default:
        return '';
    }
  }

  getActivityStatus(status: any) {
    switch (status) {
      case 'InProgress':
        return 'In Progress';
      case 'Pending':
        return 'Pending';
      case 'Completed':
        return 'Completed'
      default:
        return
    }
  }

  getDprStatus(status: any) {
    switch (status) {
      case 'Pending':
        return 'pending';
      case 'InProgress':
        return 'progress';
      default:
        return '';
    }
  }

  // getStatusText method for displaying status as text (optional, based on your original logic)
  getStatusText(status: number): string {
    switch (status) {
      case 1:
        return 'Pending';
      case 2:
        return 'Approved';
      case 3:
        return 'Rejected';
      default:
        return 'Unknown';
    }
  }

  // ------------------------------------- Approve Dpr List ------------------------------------- //

  approveDprList(dprId: any, status: number, update: any, reason: string): void {
    const params = { dprId: dprId, dprStatus: status, updatedBy: update, rejectedComments: reason };
    this.dprService.postApproveList(params, Apiendpoint.approveList).subscribe({
      next: (response: any) => {
        if (status == 2) {
          this.toastr.success('Updated Successfully', 'Success', {
            timeOut: 2000,
            extendedTimeOut: 1000,
          });
        } else {
          this.toastr.error('Rejected Successfully', 'Error', {
            timeOut: 2000,
            extendedTimeOut: 1000,
          });
        }

        // Find the item in `allList`
        const updatedItemIndex = this.allList.findIndex((item: any) => item.id === dprId);
        if (updatedItemIndex !== -1) {
          // Update the status of the item
          this.allList[updatedItemIndex].status = status;

          // Reapply filters for tab data
          this.pendingList = this.allList.filter((item: any) => item.status === 1);
          this.approvedList = this.allList.filter((item: any) => item.status === 2);
          this.rejectedList = this.allList.filter((item: any) => item.status === 3);
        }
      },
      error: (error) => {
        //console.error('Error updating status:', error);
      }
    });
  }

  openRejectDialog(dprId: number, status: any, updatedBy: string, content: any) {
    this.dprId = dprId;
    this.updatedId = updatedBy;
    this.modalService.open(content, { centered: true }).result.then((result) => {
      if (result === 'Submit') {
        // If user submits, proceed with the rejection
        this.approveDprList(dprId, status, updatedBy, this.rejectReason);
      }
    }).catch(() => {
      // Handle dismissal without submission
      //console.log('Modal dismissed');
    });
  }

  submitRejectReason(modal: any) {
    this.approveDprList(this.dprId, 3, this.updatedId, this.rejectReason)
  }

  splitDataByStatus() {
    // Separate lists based on status
    this.pendingList = this.allList.filter((item: any) => item.status === 1);
    this.approvedList = this.allList.filter((item: any) => item.status === 2);
    this.rejectedList = this.allList.filter((item: any) => item.status === 3);
  }

  openTimeLineModal(modal: any): void {
    this.modalService.open(modal, { centered: true, scrollable: true });
  }

  openTransferModal(modal: any): void {
    this.modalService.open(modal, { centered: true, scrollable: true });
  }

  goToTimeline(id: any, modal: any) {
    this.modalService.open(modal, { centered: true, scrollable: true, size: 'md' });
    this.getId = id
    this.getDprApproveRejectList(id);
  }

  onPageChange(page: number) {
    //console.log("Page changed to:", page);
    this.apprCurrentPageNumber = page;
  }

  getApprMinValue(page: number, pageSize: number, collectionSize: number) {
    return Math.min(page * pageSize, collectionSize);
  }

  onApprPageSizeChange() {
    if (this.allCurrentPageNumber > Math.ceil(this.allList.length / this.itemsPerPage)) {
      this.allCurrentPageNumber = Math.ceil(this.allList.length / this.itemsPerPage);
    }
    else if (this.apprCurrentPageNumber > Math.ceil(this.approvedList.length / this.itemsPerPage)) {
      this.apprCurrentPageNumber = Math.ceil(this.approvedList.length / this.itemsPerPage);
    }
    else if (this.rejectedCurrentPageNumber > Math.ceil(this.rejectedList.length / this.itemsPerPage)) {
      this.rejectedCurrentPageNumber = Math.ceil(this.rejectedList.length / this.itemsPerPage);
    }
    else if (this.pendingCurrentPageNumber > Math.ceil(this.pendingList.length / this.itemsPerPage)) {
      this.pendingCurrentPageNumber = Math.ceil(this.pendingList.length / this.itemsPerPage);
    }
  }

  //File Export //
  exportSelectedData(): void {
    // Ensure there is selected data
    if (this.selectedItems.length === 0) {
      alert('No data selected for export');
      return;
    }

    // Determine the site engineer's name from the first selected item (assuming consistency across selections)
    const siteEngineerName = this.selectedItems[0]?.employeeName || 'Unknown';

    // Set the sheet name based on the active tab
    let sheetName = '';
    if (this.activeStatusCode === 3) {
      sheetName = this.selectedItems.length === 1
        ? 'DPR_Forecast'
        : 'DPR_All_Forecast'
    } else {
      // Otherwise, use the default naming convention
      sheetName = this.selectedItems.length === 1
        ? `DPR_${siteEngineerName}`
        : `DPR_All_SiteEngineers`;
    }

    // Flatten the selected data (parent + child rows)
    const flattenedData = this.selectedItems.reduce((acc, item) => {
      if (item.boqActivityListLineDto_Response && item.boqActivityListLineDto_Response.length > 0) {
        item.boqActivityListLineDto_Response.forEach((childItem: any) => {
          acc.push({
            headerBOQActivityId: item.headerBOQActivityId,
            // department: item.department,
            employeeName: item.employeeName,
            createdDate: item.createdDate,
            boqNo: childItem.boqNo,
            activityId: childItem.activityId,
            activityName: childItem.activityName,
            boqDescription: childItem.boqDescription,
            division: childItem.division,
          });
        });
      } else {
        acc.push({
          headerBOQActivityId: item.headerBOQActivityId,
          // department: item.department,
          employeeName: item.employeeName,
          createdDate: item.createdDate,
          boqNo: '',
          activityId: '',
          activityName: '',
          boqDescription: '',
          division: '',
        });
      }
      return acc;
    }, []);

    // Create worksheet from flattened data
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(flattenedData);


    // Create the workbook with the dynamic sheet name
    const workbook: XLSX.WorkBook = { Sheets: { [sheetName]: worksheet }, SheetNames: [sheetName] };

    // Generate Excel file and trigger download
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob: Blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `${sheetName}.xlsx`);

    // Clear selected items and uncheck checkboxes
    this.selectedItems = [];
    this.getPaginatedData().forEach(item => {
      item.selected = false;
    });

    //console.log('Export complete, checkboxes cleared.');
  }


  sortNewTable(columnIndex: number) {

    const actionColumnIndex = this.approvedTableHeaders.length - 1; // Adjust the index if needed
    if (columnIndex === actionColumnIndex) {
      return; // Exit without sorting
    }
    // Toggle the sort direction if the same column is clicked
    if (this.newSortColumn === columnIndex) {
      this.newSortDirection = this.newSortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // Set new column to sort and default to ascending order
      this.newSortColumn = columnIndex;
      this.newSortDirection = 'asc';
    }

    // Sorting logic based on column type (string, number, or date)
    const currentList = this.determineNewCurrentList(); // Get the current list for sorting
    currentList.sort((a, b) => {
      const valueA = Object.values(a)[columnIndex];
      const valueB = Object.values(b)[columnIndex];

      // Handle null or undefined values
      if (valueA == null) return this.newSortDirection === 'asc' ? -1 : 1;
      if (valueB == null) return this.newSortDirection === 'asc' ? 1 : -1;

      let comparison = 0;
      if (typeof valueA === 'string' && typeof valueB === 'string') {
        comparison = valueA.localeCompare(valueB);
      } else if (typeof valueA === 'number' && typeof valueB === 'number') {
        comparison = valueA - valueB;
      } else if (valueA instanceof Date && valueB instanceof Date) {
        comparison = valueA.getTime() - valueB.getTime(); // For date comparison
      }

      return this.newSortDirection === 'asc' ? comparison : -comparison;
    });
  }

  // Helper method to determine the current list being displayed
  determineNewCurrentList(): any[] {
    const activeTabId = document.querySelector('.tab-pane.active')?.id;

    switch (activeTabId) {
      case 'all':
        return this.allList;
      case 'pending':
        return this.pendingList;
      case 'approved':
        return this.approvedList;
      case 'rejected':
        return this.rejectedList;
      default:
        return this.allList; // Default to 'all' if no tab is specifically active
    }
  }
  selectFile(): void {
    if (this.selectedFile) {
      const formData = new FormData();
      formData.append('file', this.selectedFile, this.selectedFile.name);

      // Debugging FormData content
      formData.forEach((value, key) => {
        //console.log(`FormData Key: ${key}, Value:`, value);
      });

      // Call the bulk upload API
      this.dprService.bulkUpload(formData, Apiendpoint.bulkUpload).subscribe({
        next: (res) => {
          //console.log('Upload successful:', res);
        },
        error: (error) => {
          //console.error('Upload failed:', error);
        },
      });
    } else {
      //console.error('No file selected');
    }
  }

}
