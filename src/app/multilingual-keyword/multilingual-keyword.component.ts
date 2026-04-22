import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-multilingual-keyword',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './multilingual-keyword.component.html',
  styleUrl: './multilingual-keyword.component.scss'
})
export class MultilingualKeywordComponent implements OnInit {

  isEditMode: boolean = false;
  searchQuery: string = ''
  multilingualList: any[] = [];
  filteredData: any[] = [];
  paginatedData: any[] = [];
  currentPage: number = 1;
  pageSize: number = 10;
  pageSizes: number[] = [10, 25, 50, 100];
  isShowDialog: boolean = false;
  addNewFieldForm!: FormGroup;
  screenType: string = 'add';



  constructor(private commonService: CommonService, private toaster: ToastrService) { }

  ngOnInit(): void {
    this.getMultilingual();
    this.syncFieldForm()
  }

  //get all multilingual words
  getMultilingual() {
    this.commonService.getAllMultilingual(Apiendpoint.getAllMultilingual).subscribe((res: any) => {
      if (res) {
        this.multilingualList = res;
        this.filteredData = structuredClone(this.multilingualList);
        this.renderPagination()
        console.log(res)
      }
    })
  }


  //update multilingual words to database
  updateMultilingual() {
    this.isEditMode = !this.isEditMode
  }


  //#region Search 

  globalSearch() {
    const searchTerm = this.searchQuery?.toLowerCase() || '';
    if (searchTerm) {
      this.currentPage = 1;
      this.filteredData = this.multilingualList.filter((activity: any) => {
        return (
          activity.variable?.toLowerCase().includes(searchTerm) ||
          activity.english?.toLowerCase().includes(searchTerm) ||
          activity.arabic?.toLowerCase().includes(searchTerm)
        );
      });
    } else {
      this.filteredData = [...this.multilingualList];
    }
    this.renderPagination();
  }
  //#endregion


  //#region Pagination

  renderPagination(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedData = this.filteredData.slice(start, end);
    // this.count = this.paginatedDetails.length;
  }

  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.renderPagination();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.renderPagination();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.renderPagination();
    }
  }

  setPage(page: number): void {
    this.currentPage = page;
    this.renderPagination();
  }

  totalPages(): number {
    return Math.ceil(this.multilingualList.length / this.pageSize);
  }

  //#endregion

  //#region Add form

  //sync field form into the html
  syncFieldForm() {
    this.addNewFieldForm = new FormGroup({
      'id': new FormControl(0),
      'field': new FormControl('', Validators.required),
      'englishDescription': new FormControl('', Validators.required),
      'arabicDescription': new FormControl('', Validators.required),
    })
  }

  //add new field form
  openFieldForm() {
    this.isShowDialog = !this.isShowDialog;
    this.screenType = 'add';
  }

  //edit multilingual word
  editMultilingual(rowData: any) {
    this.isShowDialog = !this.isShowDialog;
    this.screenType = 'edit';
    this.addNewFieldForm.setValue({
      id: rowData.id,
      field: rowData.variable,
      englishDescription: rowData.english,
      arabicDescription: rowData.arabic
    });
  }

  //cancel the dialog box
  cancelDialog() {
    this.isShowDialog = !this.isShowDialog;
    this.screenType = '';
    this.addNewFieldForm.reset();
  }

  //add/ update the multilingual fields
  addUpdateMultilingual() {
    console.log(this.addNewFieldForm.value)
    if (this.addNewFieldForm.invalid) {
      this.toaster.error('Please enter all the required fields.');
      return;
    }

    const payload = {
      "english": this.addNewFieldForm.value.englishDescription,
      "arabic": this.addNewFieldForm.value.arabicDescription,
      "variable": this.addNewFieldForm.value.field
    }

    console.log(this.screenType)

    if (this.screenType === 'add') {
      this.commonService.addNewMultilingualWord(Apiendpoint.addMultilingual, payload).subscribe((res: any) => {
        this.toaster.success(res.message)
        this.addNewFieldForm.reset();
        this.isShowDialog = false;
        this.getMultilingual();
      })
    }
    else if (this.screenType === 'edit') {
      this.commonService.updateMultilingual(Apiendpoint.updateMultilingual, this.addNewFieldForm.value.id, payload).subscribe((res: any) => {
        this.toaster.success(res.message)
        this.addNewFieldForm.reset();
        this.isShowDialog = false;
        this.getMultilingual();
      })
    }

  }

  //#endregion

}
