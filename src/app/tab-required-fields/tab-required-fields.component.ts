import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Subject, takeUntil } from 'rxjs';
import { Apiendpoint } from '../api/apiendpoint';
import { ToastrService } from 'ngx-toastr';
import { FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-tab-required-fields',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './tab-required-fields.component.html',
  styleUrl: './tab-required-fields.component.scss'
})
export class TabRequiredFieldsComponent implements OnInit {

  isEditMode: boolean = false;
  formFieldsList: any[] = [];
  projectList: any[] = [];
  selectedProjectNo: any = '';
  viewMode: string = 'view';
  requiredField!: FormGroup;
  isModifiedMode: boolean = false;



  constructor(private commonService: CommonService, private toasterSer: ToastrService, private fb: FormBuilder) { }

  ngOnInit(): void {
    this.syncForm()
    this.getAllProjects()
    // this.getAllFieldsByProjectNo()
  }

  //#region Form sync

  syncForm() {
    this.requiredField = this.fb.group({
      pageName: new FormControl('', Validators.required),
      fields: this.fb.array([])
    })
  }

  //get a form control access
  get fieldsControls() {
    return this.requiredField.get('fields') as FormArray;
  }

  addFields() {
    this.fieldsControls.push(
      this.fb.group({
        id: [0],
        fieldName: ['', Validators.required],
        isRequired: [true]
      })
    );
  }

  removeItem(index: number) {
    this.fieldsControls.removeAt(index);
  }

  removeAllItems() {
    while (this.fieldsControls.length !== 0) {
      this.fieldsControls.removeAt(0);
    }
  }

  resetForm() {
    this.fieldsControls.clear();
    this.requiredField.reset();
    this.removeAllItems()
  }

  //#region 

  //get allProjects 

  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      this.projectList = res.body.details.length ? res.body.details : [];
    })
  }

  onProjectChange() {
    this.getAllFieldsByProjectNo()
  }

  getAllFieldsByProjectNo() {
    this.commonService.getAllDataByProjectId(Apiendpoint.mandatoryField, this.selectedProjectNo).subscribe((res: any) => {
      this.formFieldsList = res.body.length ? res.body : [];
    })
  }

  updateMandatoryField() {
    const payload: any = this.formFieldsList?.map((val: any) => ({
      moduleName: val.moduleName,
      fieldDetails: val.fieldDetails?.map((child: any) => ({
        id: child.id,
        fieldName: child.fieldName,
        isRequired: child.isRequired
      })) || []
    })) || [];

    console.log(payload)
    this.commonService.postDataByProjectId(Apiendpoint.updateMandatoryField, this.selectedProjectNo, payload).subscribe((res: any) => {
      if (!res.isSuccess) {
        this.toasterSer.error(res.statusText);
        return;
      };
      this.isEditMode = !this.isEditMode
      this.toasterSer.success(res.statusText);
      this.getAllFieldsByProjectNo()
    })
  }

  cancelUpdate() {
    this.isEditMode = !this.isEditMode;
    this.getAllFieldsByProjectNo()
  }

  openCreateScreen() {
    this.viewMode = 'edit';
    this.addFields()
  }

  cancelCreateScreen() {
    this.viewMode = 'view';
    this.isModifiedMode = false;
    this.resetForm()
  }

  addUpdateFields() {
    if (this.requiredField.invalid) {
      this.toasterSer.error('Please fill all the required field.');
      return;
    }
    let payload: {} = [
      {
        "moduleName": this.requiredField.value.pageName,
        "fieldDetails": this.requiredField.value.fields.length ? this.requiredField.value.fields.map((val: any) => {
          let fieldObj = {
            "id": val.id || 0,
            "fieldName": val.fieldName,
            "isRequired": val.isRequired
          };
          return fieldObj;
        }) : []
      }
    ];
    console.log(payload)
    this.commonService.addUpdateMandatory(Apiendpoint.addUpdateMandatoryField, payload).subscribe((res: any) => {
      if (!res.isSuccess) {
        this.toasterSer.error(res.statusText);
        return;
      }
      this.toasterSer.success(res.statusText);
      this.viewMode = 'view';
      this.isModifiedMode = false;
      this.resetForm();
      this.getAllFieldsByProjectNo()
    })
  }

  modifiedFields() {
    this.isModifiedMode = true;
  }

  modifyCurrentField(currentField: any) {
    this.viewMode = 'edit';
    console.log(currentField.moduleName)
    this.requiredField.get('pageName')?.setValue(currentField.moduleName);
    currentField.fieldDetails.forEach((val: any) => {
      this.fieldsControls.push(
        this.fb.group({
          id: [val.id],
          fieldName: [val.fieldName, Validators.required],
          isRequired: [val.isRequired]
        })
      );
    })
  }




}
