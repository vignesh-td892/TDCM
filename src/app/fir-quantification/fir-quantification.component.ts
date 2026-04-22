import { CommonModule, DatePipe, NgStyle } from '@angular/common';
import { Component } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Location } from '@angular/common';
import { an } from '@fullcalendar/core/internal-common';
import { Apiendpoint } from '../api/apiendpoint';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../services/api.service';
import { Router } from '@angular/router';
import { environment } from '../environment/environment';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommonService } from '../services/common.service';
@Component({
  selector: 'app-fir-quantification',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, NgStyle],
  providers: [DatePipe],
  templateUrl: './fir-quantification.component.html',
  styleUrl: './fir-quantification.component.scss'
})
export class FirQuantificationComponent {
  firDetails: any;
  firForm!: FormGroup;
  calculationForm: FormGroup;
  totalQuantity = 0;
  showForm: boolean = false;
  lineNumber: any;
  selectedBOQNumbers: string[] = []; // Track selected BOQs
  boqOptions: any[] = []; // Hardcoded BOQ options
  unit: any;
  projectNo: any;
  firId: any;
  firDocumentPaths: FirDocument[] = [];
  firDrawingPaths: any[] = [];
  firClientDocPaths: FirDocument[] = [];
  siteEngDrawing: FirDocument[] = [];
  parentData: any;
  childrenData: any[] = [];
  activityId: any;
  truncatedItemDescp1Row: { [key: number]: boolean } = {};
  truncatedItemDescp2Row: { [key: number]: boolean } = {};
  truncateLimit: number = 50;
  boqType: { [key: number]: string } = {}

  isShowDialog: boolean = false;
  materialList: any[] = [];
  selectedItemCode: any;
  selectedMaterial: any = {
    "mirId": '',
    "itemCode": "",
    "itemDescription": "",
    "boqNumber": "",
    "createdDate": "",
    "inspectedQty": '',
    "utilizedQty": '',
    "availableQty": ''
  }
  selectedFirLineItem: any;
  selectedBoqType: { [key: number]: string } = {};
  requestedQty: { [key: number]: string } = {};
  isFirCalc: boolean = false;

  constructor(private fb: FormBuilder,
    private datepipe: DatePipe, private location: Location,
    private router: Router, private toastr: ToastrService, private apiService: ApiService,
    private commonService: CommonService, private aprSer: ApiService, private sanitizer: DomSanitizer) {
    this.calculationForm = this.fb.group({
      sections: this.fb.array([]), // FormArray for dynamic sections
    });
    this.addSection(); // Add an initial section

    this.firForm = this.fb.group({
      firReferenceNo: [{ value: '' }],
      firCode: [{ value: '' }],
      consultantComments: [{ value: '' }],
      firDate: [{ value: '' }],
      drawingRefNo: [{ value: '' }],
      mirRefNo: [{ value: '' }],
      boqqty: [{ value: '' }],
      actId: [{ value: '' }],
      actName: [{ value: '' }],
      attachment: [{ value: '' }],
      firqty: [{ value: '' }],
      type: [{ value: '' }]
    });

  }

  ngOnInit(): void {
    this.projectNo = sessionStorage.getItem('projectNumber');
    // Retrieve data from state
    console.log(history.state.firDetails)
    const firDetails = history.state.firDetails;
    this.firDetails = history.state.firDetails;
    console.log('firrrr', firDetails,this.firDetails);
    this.lineNumber = this.firDetails.lineNumber;
    this.firDocumentPaths = this.mapFirDocumentPaths(firDetails?.firDocumentPath)
    this.firDrawingPaths = this.mapFirDocumentPaths(firDetails?.drawingPath);
    this.siteEngDrawing = this.mapFirDocumentPaths(firDetails?.siteEngineerDrawingPath)
    this.firClientDocPaths = this.mapFirDocumentPaths(firDetails?.firClientUploadDocumentPath);
    this.activityId = this.firDetails.activityProgressId;
    //console.log('Received firDetails:', firDetails);

    // Patch data into the form
    if (firDetails) {

      // console.log('fir has details')
      this.firForm.patchValue({
        firReferenceNo: firDetails.referenceNo,
        firCode: firDetails.firId,
        consultantComments: firDetails.description,
        firDate: this.datepipe.transform(firDetails.firSubmittedDate, 'd MMMM y') || '',
        mirRefNo: firDetails.mirNo,
        boqqty: firDetails.boqQuantity,
        actId: firDetails.activityId,
        actName: firDetails.activityName,
        firqty: firDetails.firQty,
        type: firDetails.type,
        drawingRefNo: firDetails.drawingReferenceNo
      });
    }
    this.boqOptions = firDetails.boqNo;
    this.unit = firDetails.unit;
    this.firId = firDetails.firId;

    const sections = this.calculationForm.get('sections') as FormArray;

    // Assume at least one section exists
    const section = sections.at(0) as FormGroup;

    section.patchValue({
      boqRefNo: this.boqOptions,
      unitOfMeasurement: this.unit,
      prevcurrentQty: this.firDetails.firCurrentQty,
      prevQty: this.firDetails.firPreviousQty,
      cumQty: this.firDetails.firCummulativeQty,
      drawingRefNo: this.firDetails.drawingReferenceNo,
      gridLines: this.firDetails.gridLines,
      number: this.firDetails.number,
      length: this.firDetails.length,
      breadth: this.firDetails.breadth,
      height: this.firDetails.height,
      currentQty: this.firDetails.firQSQuantifiedQty ? this.firDetails.firQSQuantifiedQty : ''
    })


    //console.log('boww',this.boqOptions,this.firForm)
    //console.log('unit',this.unit, this.firForm)

    this.onBOQSelect(this.boqOptions, 0);
    this.getMaterialDetails();

  }
  toggleExpand(row: any) {
    this.parentData.forEach((val: any) => {
      if (val !== row) val.isExpanded = false;
    });
    row.isExpanded = !row.isExpanded;
    if (row.isExpanded) this.getBreakdown(row)
  }

  getBreakdown(row: any) {
    const param = { itemCode: row.itemCode, itemDes: row.itemDescription, act: row.activityId, boqNo: row.boQno, firId: row.firId, firLineNumber: row.firLineNumber };
    this.commonService.getmaterial(param, Apiendpoint.FIRMaterialUtilizedBreakdown).subscribe((res: any) => {
      this.childrenData = res.body.details ? res.body.details : [];
      // this.childrenData.push();
      // console.log(this.childrenData)
    })
  }

  onLinkClick(row: any, index: any) {
    console.log('bowww', row, this.boqType, this.boqType[index])
    const obj = [{
      activityId: row.activityId,
      boqNumber: row.boQno,
      itemCode: row.itemCode,
      firLineNumber: row.firLineNumber.toString(),
      firId: row.firId.toString(),
      itemDescription: row.itemDescription,
      qsFinalQty: row.qsQty?.toString(),
      activityProgressId: this.activityId.toString(),
      boqType: this.boqType[index],
      firDprId: this.firDetails.id.toString()
    }];
    console.log('obbj', obj)
    this.apiService.postApi(obj, Apiendpoint.FIRAllocateFIRMaterials).subscribe({
      next: (res: any) => {
        if (res?.isSuccess) {
          this.toastr.success(res?.statusText);
          this.getMaterialDetails(index);
          if (row?.isExpanded) {
            this.getBreakdown(row);
          }
        } else {
          this.toastr.error(res?.statusText);
        }
      },
      error: (err: any) => {

      }
    })

  }
  get sections(): FormArray {
    return this.calculationForm.get('sections') as FormArray;
  }
  getMaterialDetails(index?: any) {
    console.log('material', this, this.firDetails)
    const param = { proNo: this.projectNo, fir: this.firDetails.id };
    this.commonService.getFirCalc(param, Apiendpoint.FIRMaterialDetails).subscribe((res: any) => {
      this.parentData = Array.isArray(res.body.details) ? res.body.details : [];
      this.parentData.forEach((val: any, index: number) => {
        if (val.qaqcApprovedQty) this.parentData[index].qsQty = val.qaqcApprovedQty;
        if (val.boqType) this.boqType[index] = val.boqType;
        if (val.boqType === 'Non-BOQ') {
          this.boqType[index] = 'Non Boq';
          this.parentData[index].isMaterialLinked = true
        }

        // this.parentData[index].isEnableAdd = val.shortageqty > 0 || !val.isAnyMIRthere
      })
      // if (index != null) this.parentData[index].isExpanded = true;
      console.log(this.parentData)
    })
  }



  addSection(): void {
    const availableBOQs = this.getAvailableBOQOptions();
    //console.log('axddd',availableBOQs)
    const section = this.fb.group({
      boqRefNo: ['', Validators.required], // Default to the first available BOQ
      unitOfMeasurement: [null], // Autofill field
      currentQty: [null], // Manual entry
      drawingRefNo: [''],
      gridLines: [''],
      number: ['', Validators.required],
      length: [''],
      breadth: [''],
      height: [''],
      type: ['td', Validators.required],
      prevcurrentQty: [''],
      prevQty: [''],
      cumQty: ['']
    });

    // Add the section to the form array
    this.sections.push(section);

    // Update the selected BOQs list
    // if (availableBOQs.length > 0) {
    //   //console.log('dn e',availableBOQs.length)
    //   this.selectedBOQNumbers.push(availableBOQs[0]);
    // }
  }

  removeSection(index: number): void {
    const selectedBOQ = this.sections.at(index).get('boqRefNo')?.value;
    if (selectedBOQ) {
      // Remove the selected BOQ from the selected list when a section is removed
      this.selectedBOQNumbers.splice(index, 1);
    }
    this.sections.removeAt(index);
  }

  onBOQSelect(_: any, index: number): void {
    const sections = this.calculationForm.get('sections') as FormArray;
    const section = sections.at(index) as FormGroup;
    const unitControl = section.get('unitOfMeasurement');

    /*** 1.  Get the real unit that belongs to the picked BOQ ***/
    let unit = this.unit; // <-- replace with actual lookup if needed
    unitControl?.setValue(unit);
    unit = unit?.toLowerCase(); // Convert unit to lowercase

    /*** 2.  Grab the dimension controls ***/
    const length = section.get('length');
    const breadth = section.get('breadth');
    const height = section.get('height');

    /*** 3.  Start from a known state ***/
    [length, breadth, height].forEach(c => {
      c?.enable({ emitEvent: false });
      c?.setValidators([Validators.required]);
    });

    /*** 4.  Apply the unit rules ***/
    const noDims = ['months', 'days', 'hrs', 'nos', 'ls', 'each', 'number', 'pcs',];
    const oneDimOnly = ['mt', 'kgs', 'lot', 'm'];
    const twoDimsOnly = ['m2'];

    if (noDims.includes(unit)) {
      [length, breadth, height].forEach(c => {
        c?.disable({ emitEvent: false });
        c?.clearValidators();
      });
    } else if (oneDimOnly.includes(unit)) {
      [breadth, height].forEach(c => {
        c?.disable({ emitEvent: false });
        c?.clearValidators();
      });
    } else if (twoDimsOnly.includes(unit)) {
      height?.disable({ emitEvent: false });
      height?.clearValidators();
    }

    /*** 5.  Tell Angular to re-evaluate ***/
    [length, breadth, height].forEach(c => c?.updateValueAndValidity());
  }





  getAvailableBOQOptions(index?: number): string[] {
    //console.log('bowwqq',this.boqOptions);
    // Ensure the available options are valid and non-null
    if (!this.boqOptions || this.boqOptions.length === 0) {
      return [];
    }
    //console.log('bowwqq',this.boqOptions);

    // If no index is provided, return all BOQ options
    if (index === undefined) {
      return this.boqOptions;
    }
    //console.log('ded',this.selectedBOQNumbers)
    // Get the currently selected BOQs in other sections
    const selectedBOQs = this.selectedBOQNumbers.filter((boq, i) => i !== index && boq);
    //console.log('ded',selectedBOQs)
    // Filter out the selected BOQs from the available options
    return this.boqOptions;
  }

  onSubmit(): void {
    debugger;
    // If itemCode is not 'Without Material', then enforce quantity match check
    // if (this.parentData.length > 0 && !this.isFirMatch) {
    //   this.toastr.error('Please enter quantity equal to FIR quantity');
    //   return;
    // }

    // if (!this.isAllMaterialLink) {
    //   this.toastr.error('Some materials are not linked properly!');
    //   return;
    // }

    if (this.calculationForm.valid) {
      debugger;
      const obj = this.sections.controls.map(section => ({
        firid: this.firDetails.id,
        currentQty: section.get('currentQty')?.value || 0,
        drawingReferenceNo: section.get('drawingRefNo')?.value || '',
        gridLines: section.get('gridLines')?.value || '',
        length: String(section.get('length')?.value || '0'),
        number: String(section.get('number')?.value || '0'),
        breadth: String(section.get('breadth')?.value || '0'),
        height: String(section.get('height')?.value || '0'),
        boqno: section.get('boqRefNo')?.value || '',
        projectNo: this.projectNo,
        quantify: true,
        type: this.firDetails.type
      }));

      console.log('objj', obj);

      this.aprSer.postApi(obj, Apiendpoint.FIRFIRMIRBOQCalculation).subscribe((res) => {
        this.toastr.success(res.statusText);
        this.router.navigate(['/taskfircalc'], { state: { firDetails: this.firDetails } });
      });
    } else {
      // You can show a toast or console log here if needed
      console.log('Form is invalid');
    }
  }

  allCurrentQtyValid(): boolean {
    return this.sections.controls.every(section => {
      const currentQty = section.get('currentQty');
      return currentQty?.value !== null && currentQty?.value !== '';
    });
  }

  calculateTotalQuantity(): void {

    try {
      this.totalQuantity = this.sections.controls.reduce((total, section) => {
        const quantity = parseFloat(section.get('number')?.value);
        const length = parseFloat(section.get('length')?.value);
        const breadth = parseFloat(section.get('breadth')?.value);
        const height = parseFloat(section.get('height')?.value);

        let currentQty = 1; // Start with 1 for multiplication

        // List of all valid (non-NaN and > 0) values to multiply
        const valuesToMultiply = [quantity, length, breadth, height].filter(val => !isNaN(val) && val > 0);
        const boqCalc = parseFloat(this.firForm.get('boqqty')?.value) - parseFloat(section.get('cumQty')?.value);

        // If at least quantity is provided, multiply all valid values
        if (!isNaN(quantity) && quantity > 0) {
          currentQty = valuesToMultiply.reduce((acc, val) => acc * val, 1);
        } else {
          currentQty = 0; // If quantity is missing or zero, result should be 0
        }
        console.log(boqCalc, (total + currentQty))
        if (!(boqCalc >= (total + currentQty))) {
          this.isFirCalc = false;
          this.toastr.error('Cannot exceed BOQ Quantity');
          console.log(boqCalc, (total + currentQty))
          // section.get('number')?.setValue('');
          // section.get('length')?.setValue('');
          // section.get('breadth')?.setValue('');
          // section.get('height')?.setValue('');
          // section.get('currentQty')?.setValue('');
          return 0
        }
        section.get('currentQty')?.setValue(currentQty, { emitEvent: false });
        this.isFirCalc = true;
        return total + currentQty;

      }, 0);
    } catch (error) {
      this.totalQuantity = 0;
    }
  }



  goBack() {
    this.location.back();
  }
  getImageUrl(relativePath: string): string {
    const baseUrl = environment.baseUrl.replace(/\/api\/$/, '/');
    return baseUrl + relativePath;
  }

  // Open image in a new tab
  openImage(imageUrl: string): void {
    window.open(imageUrl, '_blank');
  }

  private mapFirDocumentPaths(paths: string[] | undefined) {
    if (!paths) return [];
    const baseUrl = environment.baseUrl.replace(/\/api\/$/, '/');
    return paths.map((path: string) => {
      const rawUrl = baseUrl + path;
      return {
        rawUrl,
        isPdf: rawUrl.toLowerCase().endsWith('.pdf'),
        safeUrl: this.sanitizer.bypassSecurityTrustResourceUrl(rawUrl)
      };
    });
  }

  // get isRestrictQty() {
  //   const qsQtyCount: number = this.parentData.reduce((acc: any, curr: any) => acc + (curr?.qsQty ? curr?.qsQty : 0), 0);
  //   const firQty: any = this.calculationForm.value.sections[0].currentQty;
  //   return firQty >= qsQtyCount
  // }

  // restrictQsQty(event: any): any {
  //   const allowedValue = this.calculationForm.value.sections[0].currentQty.toString(); // convert to string
  //   const key = event.key;
  //   // Allow navigation keys (Backspace, Tab, Arrow keys)
  //   if (['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight'].includes(key)) {
  //     return;
  //   }
  //   if (!this.isRestrictQty) {
  //     event.preventDefault();
  //   }
  // }

  get firQty(): number {
    return parseFloat(this.calculationForm.value.sections[0].currentQty || 0);
  }

  get totalQsQty(): number {
    return this.parentData.reduce((acc: number, curr: any) => acc + (curr?.qsQty ? Number(curr.qsQty) : 0), 0);
  }
  get subQsQty(): number {
    return this.materialList.reduce((acc: number, curr: any) => acc + (curr?.requestedQty ? Number(curr.requestedQty) : 0), 0);
  }

  roundToTwo(num: number) {
    return Number(num.toFixed(2));
  }

  restrictQsQty(event: KeyboardEvent, row: any): void {
    if (this.firQty == 0) {
      this.toastr.error('Calculate the FIR quantity first.');
      event.preventDefault();
      return;
    }

    const key = event.key;
    const input = event.target as HTMLInputElement;

    // Allow navigation & control keys
    if (['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(key)) {
      return;
    }

    // Allow digits
    if (/^[0-9]$/.test(key)) {
      // fine
    }
    // Allow one decimal point
    else if (key === '.' && !input.value.includes('.')) {
      return;
    }
    // Block others
    else {
      event.preventDefault();
      return;
    }

    // Simulate next value
    const nextValue = input.value + key;

    // ✅ If user just typed "." or ends with ".", allow typing further (no FIR check yet)
    if (nextValue.endsWith('.')) {
      return;
    }

    const parsedValue = parseFloat(nextValue);

    if (isNaN(parsedValue)) {
      event.preventDefault();
      return;
    }

    const currentTotal = this.totalQsQty;
    const newTotal = currentTotal - Number(row || 0) + parsedValue;

    console.log(newTotal, this.firQty)

    // ✅ Only check FIR if user has a valid decimal number
    if (!isNaN(newTotal) && this.roundToTwo(newTotal) > this.firQty) {
      event.preventDefault();
      this.toastr.error('Cannot exceed the total FIR quantity.');
    }
  }

  trackByIndex(index: number): number {
    return index;
  }



  //#region New changes

  resetMaterialLink(firLineNo: string | number): void {
    const params = { firLineNumber: firLineNo };
    this.commonService.resetLinkedMaterials(Apiendpoint.resetMaterialLink, params)
      .subscribe({
        next: () => {
          this.getMaterialDetails();
          this.boqType = {}
          this.toastr.success('Material reset successfully.');
        },
        error: (err) => {
          this.toastr.error('Unable to reset material.');
        }
      });
  }

  addMaterialForFir(firData: any, index: any) {

    // console.log('log')

    this.selectedFirLineItem = firData
    this.getAllMaterial(firData, index);
    // this.isShowDialog = true;
  }

  onSelectChange(event: any) {

    this.selectedMaterial = this.materialList.find(m => m.itemCode === this.selectedItemCode);
    console.log(this.selectedMaterial)
  }

  //get all material list
  getAllMaterial(firData: any, index: any) {
    this.materialList = []
    const params: any = { itemCode: firData.itemCode, activityId: this.firDetails.activityId }
    this.commonService.getAllMaterial(Apiendpoint.getAllMaterialList, params).subscribe({
      next: (res: any) => {
        if (res.body !== null && res.body.details.length > 0) {
          // this.boqType[index] = '';
          // firData.qsQty = '';
          this.materialList = res.body.details;
          this.isShowDialog = true;
          this.selectedMaterial = '';
          this.selectedItemCode = '';
          this.requestedQty = ''
          this.selectedBoqType = '';
        }
        else {
          this.toastr.error(res.statusText)
        }
      },
      error: (err: any) => {
        this.toastr.error("Failed to load material list.")
      }
    })
  }

  //post material for fir
  // updateMaterialForFir(materialData: any) {
  //   const payload = {
  //     "mirId": materialData.mirId,
  //     "mirLineNumber": materialData.id.toString(),
  //     "firId": this.selectedFirLineItem.firId.toString(),
  //     "firLineNumber": this.selectedFirLineItem.firLineNumber.toString(),
  //     "itemCode": materialData.itemCode,
  //     "itemDescription": materialData.itemDescription,
  //     "boqNumber": materialData.boqNumber,
  //     "boqType": materialData.boqType,
  //     "activityId": this.selectedFirLineItem.activityId,
  //     "requestedQty": materialData.requestedQty
  //   };
  //   this.commonService.addUpdateFirMaterial(Apiendpoint.postFirMaterial, payload).subscribe({
  //     next: (res: any) => {
  //       this.getMaterialDetails();
  //       // this.cancelDialog()
  //       this.toastr.success('Material posted successfully.');
  //     },
  //     error: (err: any) => {
  //       this.cancelDialog()
  //       this.toastr.error("Unable to post material. Please try again.")
  //     }
  //   });
  // }

  updateMaterialForFir() {
    let payload: any[] = [];
    this.materialList.forEach((data: any) => {
      // if (data.isChecked && !data.requestedQty && !data.boqType) {
      //   this.toastr.error('Please select the boq type.');
      //   return;
      // }
      if (data.isChecked) {
        console.log(data)
        let materialData = {
          "mirId": data.mirId,
          "mirLineNumber": data.id.toString(),
          "firId": this.selectedFirLineItem.firId.toString(),
          "firLineNumber": this.selectedFirLineItem.firLineNumber.toString(),
          "itemCode": data.itemCode,
          "itemDescription": data.itemDescription,
          "boqNumber": data.boqNumber,
          "boqType": data.boqType,
          "activityId": this.selectedFirLineItem.activityId,
          "requestedQty": data.requestedQty,
          "firDprId": this.firDetails.id.toString()
        }
        payload.push(materialData);
      }
    })
    console.log(payload)
    this.commonService.addUpdateFirMaterial(Apiendpoint.postFirMaterial, payload).subscribe({
      next: (res: any) => {

        this.cancelDialog()
        this.toastr.success('Material posted successfully.');
      },
      error: (err: any) => {
        this.cancelDialog()
        this.toastr.error("Unable to post material. Please try again.")
      }
    });
  }

  //cancel the dialog 
  cancelDialog() {
    this.getMaterialDetails();
    this.isShowDialog = false;
    this.selectedMaterial = '';
    this.selectedItemCode = '';
    this.requestedQty = '';
    this.selectedBoqType = '';
  }


  //#endregion


  restrictQty(event: KeyboardEvent, resQty: any, avalQty: any) {

    const key = event.key;
    const input = event.target as HTMLInputElement;
    if (['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(key)) return;
    if (!/^[0-9]$/.test(key) && (key !== '.' || input.value.includes('.'))) {
      event.preventDefault();
      return;
    }
    const nextValue = input.value + key;
    if (nextValue.endsWith('.')) return;
    const parsedValue = parseFloat(nextValue);
    if (isNaN(parsedValue)) {
      event.preventDefault();
      return;
    }
    if (parsedValue > avalQty) {
      event.preventDefault();
      this.toastr.error('Cannot exceed the Available quantity.');
    }
    const newTotal = this.totalQsQty + this.subQsQty - Number(resQty || 0) + parsedValue;
    if (this.roundToTwo(newTotal) > this.firQty) {
      event.preventDefault();
      this.toastr.error('Cannot exceed the total FIR quantity.');
    }
    // if (this.selectedFirLineItem.isAnyMIRthere) {
    //   const key = event.key;
    //   const input = event.target as HTMLInputElement;
    //   if (['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(key)) return;
    //   if (/^[0-9]$/.test(key)) {
    //   } else if (key === '.' && !input.value.includes('.')) return;
    //   else {
    //     event.preventDefault();
    //     return;
    //   }
    //   const nextValue = input.value + key;
    //   if (nextValue.endsWith('.')) return;
    //   const parsedValue = parseFloat(nextValue);
    //   if (isNaN(parsedValue)) {
    //     event.preventDefault();
    //     return;
    //   }
    //   const newTotal = this.subQsQty - Number(data || 0) + parsedValue;
    //   if (!isNaN(newTotal) && newTotal > this.subQsQty) {
    //     event.preventDefault();
    //     this.toastr.error('Cannot exceed the shortage quantity.');
    //     return;
    //   }
    // }

    // else {
    //   const key = event.key;
    //   const input = event.target as HTMLInputElement;
    //   if (['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(key)) return;
    //   if (/^[0-9]$/.test(key)) {
    //   } else if (key === '.' && !input.value.includes('.')) return;
    //   else {
    //     event.preventDefault();
    //     return;
    //   }
    //   const nextValue = input.value + key;
    //   if (nextValue.endsWith('.')) return;
    //   const parsedValue = parseFloat(nextValue);
    //   if (isNaN(parsedValue)) {
    //     event.preventDefault();
    //     return;
    //   }
    //   const currentTotal = this.totalQsQty;
    //   const newTotal = currentTotal + parsedValue;
    //   console.log(newTotal, this.firQty, currentTotal, parsedValue)
    //   if (!isNaN(newTotal) && newTotal > this.firQty) {

    //     event.preventDefault();
    //     this.toastr.error('Cannot exceed the shortage quantity.');
    //     return;
    //   }
    // }
  }



  //#region Validatin conditon
  get isFirMatch() {
    return this.firQty === this.totalQsQty;
  }

  get isShowCalculate() {
    return this.calculationForm.invalid || this.firDetails.quantify
  }

  get isFirCalculated() {
    return this.isFirCalc || this.firDetails.quantify
  }




  //#endregion


  updateNonBoqMat(matItems: any, index: any) {
    let payload: any = [
      {
        "firId": matItems.firId.toString(),
        "firLineNumber": matItems.firLineNumber.toString(),
        "mirId": '',
        "mirLineNumber": '',
        "activityId": matItems.activityId,
        "boqNumber": matItems.boQno,
        "itemCode": matItems.itemCode,
        "itemDescription": matItems.itemDescription,
        "boqType": this.boqType[index],
      }
    ];

    this.commonService.updateNonBoqMatItems(Apiendpoint.updateNonBoqMat, payload).subscribe({
      next: (res: any) => {
        console.log(res)
        this.toastr.success(res.statusText)
        this.getMaterialDetails()
      },
      error: (err: any) => {
        this.toastr.success(err.statusText)
      }
    })
  }

  handleBoqType(index: any) {
    if (this.boqType[index] === 'Non Boq') {
      this.parentData[index].qsQty = ''
    }
  }

  selectMaterial(event: any, index: any) {
    if (!event.target.checked) {
      this.materialList[index].requestedQty = '';
      this.materialList[index].boqType = '';
    }
    this.materialList[index].isChecked = event.target.checked;
  }

  get isAllMaterialLink() {
    return this.parentData.every((val: any) => {
      if (val.qsQty != 0 || val.qsQty || val.qsQty != '' || val.qsQty != null) {
        return val.isMaterialLinked
      }
      else {
        return true;
      }
    })
  }




}

export interface FirDocument {
  rawUrl: string;
  safeUrl: SafeResourceUrl;
  isPdf: boolean;
}

