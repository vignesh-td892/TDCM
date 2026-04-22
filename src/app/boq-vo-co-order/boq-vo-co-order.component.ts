import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';

@Component({
  selector: 'app-boq-vo-co-order',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule, ReactiveFormsModule],
  templateUrl: './boq-vo-co-order.component.html',
  styleUrl: './boq-vo-co-order.component.scss'
})
export class BoqVoCoOrderComponent implements OnInit {

  creatorDetailsForm!: FormGroup;
  voCoTypeForm!: FormGroup;
  attachmentDetailsForm!: FormGroup;
  voCoDetailsForm!: FormGroup;
  quantityAmendmentForm!: FormGroup;
  BOQChangeOrderForm!: FormGroup;

  // helper arrays for clean *ngFor
  attachmentFields = [
    { control: 'voClientApproved', label: 'Variation Oder - Client Approval' },
    { control: 'drawing', label: 'Drawing' },
    { control: 'emailCopy', label: 'PM Approval - Email Copy' },
    { control: 'materialSubmittal', label: 'Material Submittal' },
    { control: 'signedCopy', label: 'PM Approval - Signed Copy' },
  ];

  isSubmitted: boolean = false;
  dropdownCollection: any;
  boqCollection:any;
  projectNo:any;
  constructor(private toaster: ToastrService, private commonService: CommonService) { }

  ngOnInit(): void {
    this.projectNo = sessionStorage.getItem('projectNumber');
    this.syncAllForms();
    this.getAllDropdown();
  }

  syncAllForms() {
    this.creatorDetailsForm = new FormGroup({
      requestorName: new FormControl(''),
      recordCreateDate: new FormControl(''),
      personId: new FormControl(''),
      department: new FormControl(''),
      mobileNo: new FormControl(''),
      employeeId: new FormControl(''),
    });

    this.voCoTypeForm = new FormGroup({
      boqDefinition: new FormControl('', Validators.required),
      isSubContract: new FormControl('', Validators.required),
      authorizedBy: new FormControl(''),
      details: new FormControl(''),
      employeeName: new FormControl(''),
      employeeId: new FormControl(''),
      actualPosition: new FormControl(''),
    });

    this.attachmentDetailsForm = new FormGroup({
      attachmentAdded: new FormControl('', Validators.required),
      voClientApproved: new FormControl(false),
      drawing: new FormControl(false),
      emailCopy: new FormControl(false),
      materialSubmittal: new FormControl(false),
      signedCopy: new FormControl(false),
    });

    this.voCoDetailsForm = new FormGroup({
      newVariationOrder: new FormControl(false),
      quantityAmendmentAddition: new FormControl(false),
      quantityAmendmentDescope: new FormControl(false),
      newBoqLineItem: new FormControl('', Validators.required),
      boqDP: new FormControl('', Validators.required),
      mtoReferenceCode: new FormControl('', Validators.required),
      boqNo: new FormControl('', Validators.required),
      contractQty: new FormControl(''),
      englishScope: new FormControl(''),
      englishDescription: new FormControl(''),
      englishUnit: new FormControl(''),
      perUnitPrice: new FormControl('', Validators.required),
      arabicScope: new FormControl(''),
      arabicDescription: new FormControl(''),
      arabicUnit: new FormControl(''),
      division: new FormControl(''),
      system: new FormControl('', Validators.required),
      subDivision: new FormControl(''),
      SYSTEM: new FormControl(''),
      facilityAreaBuilding: new FormControl(''),
      buildingName: new FormControl(''),
      location: new FormControl(''),
      boqQuantity: new FormControl(''),
      totalBoqCost: new FormControl(''),
    });

    this.quantityAmendmentForm = new FormGroup({
      qtyVariation: new FormControl(''),
      aditionalQty: new FormControl('', Validators.required),
      descopeQty: new FormControl(''),
      boqDescopeCost: new FormControl(''),
      boqAdditionalCost: new FormControl(''),
      revisedTotalQty: new FormControl(''),
      revisedBoqCost: new FormControl(''),
      materialCostCurrency: new FormControl(''),
    });

    this.BOQChangeOrderForm = new FormGroup({
      revision1: new FormControl(''),
      revision2: new FormControl(''),
      revision3: new FormControl(''),
      revision4: new FormControl(''),
      revision: new FormControl(''),
    });
    // this.setValue()
  }

  setValue() {

    this.creatorDetailsForm.setValue({
      requestorName: 'Arun Kumar',
      recordCreateDate: '2025-11-17',
      personId: 'EMP10234',
      department: 'Engineering',
      mobileNo: '9876543210',
      employeeId: 'EID5547'
    });


    this.voCoTypeForm.setValue({
      boqDefinition: 'Yes',
      isSubContract: 'Yes',
      authorizedBy: 'Project Manager',
      details: 'TD / Sub Contract',
      employeeName: 'John Mathew',
      employeeId: 'EMP7643',
      actualPosition: 'Senior Engineer'
    });



    this.attachmentDetailsForm.setValue({
      attachmentAdded: 'Yes',
      voClientApproved: true,
      drawing: true,
      emailCopy: false,
      materialSubmittal: true,
      signedCopy: true
    });


    this.voCoDetailsForm.setValue({
      newVariationOrder: true,
      quantityAmendmentAddition: false,
      quantityAmendmentDescope: false,
      newBoqLineItem: 'BOQ-ITEM-009',
      boqDP: 'Yes',
      mtoReferenceCode: 'MTO-56478',
      boqNo: 'BOQ-8821',
      contractQty: 120,
      englishScope: 'Electrical wiring for Building A',
      englishDescription: 'Includes supply and installation of wiring and conduits.',
      englishUnit: 'Meter',
      perUnitPrice: 250,
      arabicScope: 'تمديدات كهربائية للمبنى A',
      arabicDescription: 'تشمل التوريد والتركيب للأسلاك والقنوات.',
      arabicUnit: 'متر',
      division: 'Electrical',
      system: 'Distribution System',
      subDivision: 'LV Panel',
      SYSTEM: 'DS-120',
      facilityAreaBuilding: 'Building A – First Floor',
      buildingName: 'Admin Complex',
      location: 'Zone B – Level 1',
      boqQuantity: 150,
      totalBoqCost: 37500
    });

    this.quantityAmendmentForm.setValue({
      qtyVariation: 'Additional Qty',
      aditionalQty: 20,
      descopeQty: 0,
      boqDescopeCost: 0,
      boqAdditionalCost: 5000,
      revisedTotalQty: 170,
      revisedBoqCost: 42500,
      materialCostCurrency: 1500
    });

    this.BOQChangeOrderForm.setValue({
      revision1: 100,
      revision2: 120,
      revision3: 150,
      revision4: 170,
      revision: 170
    });

  }
  getBoqDetails(){
    const boqDPValue = this.voCoDetailsForm.get('boqDP')?.value;
    const params = { boqNo:boqDPValue , projectNo: this.projectNo };
    this.commonService.getAllActByBoqNo(Apiendpoint.GetBoqDetailsData,params).subscribe(res=>{
     console.log('res',res);
     const value = res.body.details;
     this.voCoDetailsForm.get('mtoReferenceCode')?.setValue(value.mtoReferenceCode);
     this.voCoDetailsForm.get('contractQty')?.setValue(value.contactQty);
     this.voCoDetailsForm.get('boqQuantity')?.setValue(value.boQ_QTY);
     this.voCoDetailsForm.get('englishScope')?.setValue(value.ScopeEnglish);
     this.voCoDetailsForm.get('englishDescription')?.setValue(value.descriptionenglish);
     this.voCoDetailsForm.get('englishUnit')?.setValue(value.unitEnglish);
     this.voCoDetailsForm.get('division')?.setValue(value.divisions);
     this.voCoDetailsForm.get('subDivision')?.setValue(value.subDivision);
     this.voCoDetailsForm.get('system')?.setValue(value.system);
     this.voCoDetailsForm.get('englishDescription')?.setValue(value.descriptionEnglish);
     this.voCoDetailsForm.get('perUnitPrice')?.setValue(value.firstPerUnitPrice);
     this.voCoDetailsForm.get('arabicDescription')?.setValue(value.descriptionArabic);
    
    })
  }
  onBoqDPChange(event: Event): void {
    this.getBoqDetails();
  const value = (event.target as HTMLSelectElement).value;
  this.voCoDetailsForm.get('boqNo')?.setValue(value);
}
onAuthorizedByChange(event: Event): void {
  const value = (event.target as HTMLSelectElement).value;
  if (value === 'Client') {
    this.voCoTypeForm.get('details')?.setValue('Client');
  } else {
    this.voCoTypeForm.get('details')?.setValue('TD / Sub Contract');
  }

  const employeeControls = ['employeeName', 'employeeId', 'actualPosition'];

  employeeControls.forEach(ctrl => {
    if (value === 'Client') {
      this.voCoTypeForm.get(ctrl)?.disable({ emitEvent: false });
    } else {
      this.voCoTypeForm.get(ctrl)?.enable({ emitEvent: false });
    }
  });
}



  //get all boq variation dropdown
  getAllDropdown() {
    const projectNo = sessionStorage.getItem('projectNumber')
    this.commonService.getMirFieldsByPjtId(Apiendpoint.getAllBoqVariationDropdown,projectNo).subscribe((res: any) => {
      if (res) {
        console.log(res)
        this.dropdownCollection = res.body;
      }
    })
  }

  //update BOQ Variation details
  updateBoqVariation() {
    if (!this.isAllFormsValid) {
      this.toaster.error("Please fill all the required fields.");
      this.isSubmitted = true;
      return;
    };
    let projectNo = sessionStorage.getItem('projectNumber')
    let boqPayload = {
      "requestorName": this.creatorDetailsForm.value.requestorName,
      "recordCreationDate": this.creatorDetailsForm.value.recordCreateDate ? this.creatorDetailsForm.value.recordCreateDate : null,
      "personId": this.creatorDetailsForm.value.personId,
      "department": this.creatorDetailsForm.value.department,
      "mobileNo": this.creatorDetailsForm.value.mobileNo,
      "voCreatorEmployeeId": this.creatorDetailsForm.value.employeeId,
      "boqDefinition": this.voCoTypeForm.value.boqDefinition,
      "subcontractedYesNo": this.voCoTypeForm.value.isSubContract,
      "vocoAuthorizedBy": this.voCoTypeForm.value.authorizedBy,
      "details": this.voCoTypeForm.value.details,
      "vocoTypeEmployeeId": this.voCoTypeForm.value.employeeId,
      "employeeName": this.voCoTypeForm.value.employeeName,
      "actualPosition": this.voCoTypeForm.value.actualPosition,
      "attachmentsAdded": this.attachmentDetailsForm.value.attachmentAdded,
      "variationOrderClientApproval": this.attachmentDetailsForm.value.voClientApproved,
      "drawing": this.attachmentDetailsForm.value.drawing,
      "materialSubmittal": this.attachmentDetailsForm.value.materialSubmittal,
      "pmApprovalEmailCopy": this.attachmentDetailsForm.value.emailCopy,
      "pmApprovalSignedCopy": this.attachmentDetailsForm.value.signedCopy,
      "variationOrderNew": this.voCoDetailsForm.value.newVariationOrder,
      "quantityAmendmentAddition": this.voCoDetailsForm.value.quantityAmendmentAddition,
      "quantityAmendmentDescope": this.voCoDetailsForm.value.quantityAmendmentDescope,
      "newBOQLineItem": this.voCoDetailsForm.value.newBoqLineItem,
      "boqdp": this.voCoDetailsForm.value.boqDP,
      "mtoReferenceCode": this.voCoDetailsForm.value.mtoReferenceCode,
      "boqNo": this.voCoDetailsForm.value.boqNo,
      "contractQty": this.voCoDetailsForm.value.contractQty ? this.voCoDetailsForm.value.contractQty : null,
      "scopeEnglish": this.voCoDetailsForm.value.englishScope,
      "descriptionEnglish": this.voCoDetailsForm.value.englishDescription,
      "unitEnglish": this.voCoDetailsForm.value.englishUnit,
      "perUnitPriceAfterDiscount": this.voCoDetailsForm.value.perUnitPrice,
      "scopeArabic": this.voCoDetailsForm.value.arabicScope,
      "descriptionArabic": this.voCoDetailsForm.value.arabicDescription,
      "unitArabic": this.voCoDetailsForm.value.arabicUnit,
      "divisions": this.voCoDetailsForm.value.division,
      "system": this.voCoDetailsForm.value.system,
      "subDivision": this.voCoDetailsForm.value.subDivision,
      "systemDPIC": this.voCoDetailsForm.value.SYSTEM,
      "facilityAreaBuilding": this.voCoDetailsForm.value.facilityAreaBuilding,
      "buildingName": this.voCoDetailsForm.value.buildingName,
      "zoneLocation": this.voCoDetailsForm.value.location,
      "boqQuantity": this.voCoDetailsForm.value.boqQuantity ? this.voCoDetailsForm.value.boqQuantity : null,
      "totalBOQCost": this.voCoDetailsForm.value.totalBoqCost ? this.voCoDetailsForm.value.totalBoqCost : null,
      "qtyVariation": this.quantityAmendmentForm.value.qtyVariation,
      "additionalQty": this.quantityAmendmentForm.value.aditionalQty ? this.quantityAmendmentForm.value.aditionalQty : null,
      "descopedQuantity": this.quantityAmendmentForm.value.descopeQty ?  this.quantityAmendmentForm.value.descopeQty : null,
      "boqDescopedCost": this.quantityAmendmentForm.value.boqDescopeCost ? this.quantityAmendmentForm.value.boqDescopeCost : null,
      "boqAdditionalCost": this.quantityAmendmentForm.value.boqAdditionalCost ? this.quantityAmendmentForm.value.boqAdditionalCost : null,
      "revisedTotalQty": this.quantityAmendmentForm.value.revisedTotalQty ? this.quantityAmendmentForm.value.revisedTotalQty : null,
      "revisedBOQCost": this.quantityAmendmentForm.value.revisedBoqCost ? this.quantityAmendmentForm.value.revisedBoqCost : null,
      "materialCostCurrency": this.quantityAmendmentForm.value.materialCostCurrency ? this.quantityAmendmentForm.value.materialCostCurrency : null,
      "boqQtyRevision01": this.BOQChangeOrderForm.value.revision1 ?  this.BOQChangeOrderForm.value.revision1 : null,
      "boqQtyRevision02": this.BOQChangeOrderForm.value.revision2 ? this.BOQChangeOrderForm.value.revision2 : null,
      "boqQtyRevision03": this.BOQChangeOrderForm.value.revision3 ? this.BOQChangeOrderForm.value.revision3 : null,
      "boqQtyRevision04": this.BOQChangeOrderForm.value.revision4 ? this.BOQChangeOrderForm.value.revision4 : null,
      "boqQtyRevision": this.BOQChangeOrderForm.value.revision ? this.BOQChangeOrderForm.value.revision : null,
      "projectNo": projectNo?.toString()
      // "projectNo": "5718-01-0"
    };
    console.log(this.BOQChangeOrderForm.value, boqPayload);
    this.commonService.updateBoqVariation(Apiendpoint.updateBOQVariation, boqPayload).subscribe((res: any) => {
      if (!res.isSucess) {
        this.toaster.success(res.statusText);
        return;
      }
      if (res) {
        this.toaster.success(res.statusText);
        this.isSubmitted = false;
        this.creatorDetailsForm.reset();
        this.voCoTypeForm.reset();
        this.attachmentDetailsForm.reset();
        this.voCoDetailsForm.reset();
        this.quantityAmendmentForm.reset();
        this.BOQChangeOrderForm.reset();
      }
    })
  }

  //Return true only if all forms are valid
  get isAllFormsValid() {
    return (this.voCoTypeForm.valid && this.attachmentDetailsForm.valid && this.voCoDetailsForm.valid && this.quantityAmendmentForm.valid);
  }


}
