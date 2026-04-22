import { CommonModule, DatePipe } from '@angular/common';
import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { ApiService } from '../services/api.service';
import { Apiendpoint } from '../api/apiendpoint';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../environment/environment';
import { DomSanitizer, SafeResourceUrl, SafeUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-mir-quantification',
  standalone: true,
  imports: [FormsModule, CommonModule, ReactiveFormsModule, DatePipe],
  providers: [DatePipe],
  templateUrl: './mir-quantification.component.html',
  styleUrl: './mir-quantification.component.scss'
})
export class MirQuantificationComponent {
  mirList = ['MIR-001', 'MIR-002', 'MIR-003', 'MIR-004'];
  selectedMir = '';
  showForm: boolean = false;
  totalQuantity = 0;
  calculationForm: FormGroup;
  mirReference!: string;
  mirCode!: string;
  boqDec!: string;
  lineNumber: any;
  consultantComments!: string;
  mirDate!: string;
  deliveryNote!: string;
  attachmentDN!: string;
  mirDocumentPaths: MirDocument[] = [];
  mirClientdocPaths: MirDocument[] = [];
  attachmentMIR!: string;
  selectedBOQNumbers: string[] = [];
  boqOptions: { boqNumber: string, uom: string }[] = [];
  mirDetails: any;
  projectNo: any;
  boqqty: any;
  mirqty: any;
  mirType!: string;
  itemCode: any;
  itemDes: any;
  inspectedQty: any;
  @ViewChild('iframeRef') iframeRef!: ElementRef;

  constructor(private fb: FormBuilder, private route: ActivatedRoute, private toastr: ToastrService, private location: Location,
    private apiSer: ApiService, private datepipe: DatePipe, private router: Router, private sanitizer: DomSanitizer
  ) {
    this.calculationForm = this.fb.group({
      sections: this.fb.array([]), // FormArray for dynamic sections
    });

    // Add an initial section
    this.addSection();
  }

  ngOnInit(): void {
    this.projectNo = sessionStorage.getItem('projectNumber');
    // Accessing the passed state data
    this.mirDetails = history.state.mirDetails;
    //console.log('Received mirDetails:', this.mirDetails);
    this.mirReference = this.mirDetails.referenceNo;
    this.mirCode = this.mirDetails.mirId;
    this.boqDec = this.mirDetails.boqDescription;
    this.lineNumber = this.mirDetails.lineNumber;
    this.consultantComments = this.mirDetails.description; // You can customize this based on your data
    this.mirDate = this.datepipe.transform(this.mirDetails.mirSubmittedDate, 'd MMMM y') || '';
    this.mirqty = this.mirDetails.mirQty;
    this.boqqty = this.mirDetails.boqQuantity;
    this.itemCode = this.mirDetails.itemCode;
    this.itemDes = this.mirDetails.itemDescription;
    this.inspectedQty = this.mirDetails.inspectedQty;
    this.deliveryNote = this.mirDetails.deliveryReferenceNo ? this.mirDetails.deliveryReferenceNo : ''; // Example for GRN ref
    this.attachmentDN = this.mirDetails.mirDocumentPath || [];
    this.mirType = this.mirDetails.type;
    console.log(this.mirType, history.state.mirDetails, 'unknown data')
    this.mirDocumentPaths = this.mapDocumentPaths(this.mirDetails?.mirDocumentPath);
    this.mirClientdocPaths = this.mapDocumentPaths(this.mirDetails?.mirClientUploadDocumentPath);
    console.log(this.mirDocumentPaths)
    this.attachmentMIR = this.mirDetails.mIRDocumentLists && this.mirDetails.mIRDocumentLists.length > 0
      ? this.mirDetails.mIRDocumentLists[0].fileLocation : '';
    // this.boqOptions = this.mirDetails.mirgrnlinesInputDto[0].grnLine_Item.map((item: { boqNumber: any; }) => item.boqNumber);
    if (this.mirDetails) {
      //  //console.log('this.',this.mirDetails.mirgrnlinesInputDto)
      //     this.mirDetails.forEach((grnLine: any) => {
      //       if (grnLine.grnLine_Item && grnLine.grnLine_Item.length > 0) {
      //         grnLine.grnLine_Item.forEach((item: any) => {
      //           this.boqOptions.push({ boqNumber: item.boqNumber, uom: item.uom || 'N/A' });
      //         });
      //       }
      //     });.
      // this.boqOptions = this.mirDetails.boqNo;
      this.boqOptions = this.mirDetails.boqNo
        ? [{ boqNumber: this.mirDetails.boqNo, uom: this.mirDetails.unit }]
        : [];  //console.log('boqqq',this.boqOptions,this.mirDetails,this.mirDetails.boqNo);
    }
    const firstBOQ = this.boqOptions[0];
    const sections = this.calculationForm.get('sections') as FormArray;
    const sectionGroup = sections.at(0) as FormGroup;

    // Patch values into the form
    sectionGroup.patchValue({
      boqRefNo: this.mirDetails.boqNo,
      unitOfMeasurement: this.mirDetails.unit,
      prevcurrentQty: this.mirDetails.mirCurrentQty,
      prevQty: this.mirDetails.mirPreviousQty,
      cumQty: this.mirDetails.mirCummulativeQty
    });
    this.onBOQSelect(firstBOQ.boqNumber, 0);

  }

  // calculateTotalQuantity(): void {
  //   this.totalQuantity = this.sections.controls.reduce((total, section) => {
  //     const quantity = section.get('currentQty')?.value || 0; // Default to 0 if no value
  //     return total + parseFloat(quantity); // Ensure the value is treated as a number
  //   }, 0);
  // }
calculateTotalQuantity(): void {
  this.totalQuantity = this.sections.controls.reduce((total, section) => {
    const rawValues = {
      length: parseFloat(section.get('length')?.value),
      breadth: parseFloat(section.get('breadth')?.value),
      height: parseFloat(section.get('height')?.value),
      number: parseFloat(section.get('number')?.value),
    };

    // Replace NaNs with 0
    const values = Object.fromEntries(
      Object.entries(rawValues).map(([key, val]) => [key, isNaN(val) ? 0 : val])
    );

    const nonZeroValues = Object.values(values).filter(v => v !== 0);

    let currentQty = 0;

    if (nonZeroValues.length === 1) {
      // Only one non-zero field — use its value directly
      currentQty = nonZeroValues[0];
    } else if (nonZeroValues.length > 1) {
      // Multiple non-zero fields — multiply all
      currentQty = nonZeroValues.reduce((acc, val) => acc * val, 1);
    }

    section.get('currentQty')?.setValue(currentQty, { emitEvent: false });

    return total + currentQty;
  }, 0);
}



  formatTwoDecimals(event: FocusEvent) {
    const input = event.target as HTMLInputElement;
    if (input.value) {
      input.value = parseFloat(input.value).toFixed(2);
      this.calculationForm.get('height')?.setValue(input.value);
    }
  }


  get sections(): FormArray {
    return this.calculationForm.get('sections') as FormArray;
  }


  addSection(): void {
    const availableBOQs = this.getAvailableBOQOptions();
    //console.log('aviala',availableBOQs);
    const section = this.fb.group({
      boqRefNo: ['', Validators.required], // Default to the first available BOQ
      unitOfMeasurement: [{ value: '', disabled: true }], // Autofill field
      currentQty: [{ value: null, disabled: true }], // Manual entry
      drawingRefNo: [''],
      gridLines: [''],
      number: ['', Validators.required],
      length: [''],
      breadth: [''],
      height: [''],
      prevcurrentQty: [{ value: '', disabled: true }],
      prevQty: [{ value: '', disabled: true }],
      cumQty: [{ value: '', disabled: true }]

      // type: ['td',Validators.required] 

    });

    // Add the section to the form array
    this.sections.push(section);

    // Update the selected BOQs list
    if (availableBOQs.length > 0) {
      this.selectedBOQNumbers.push();
    }
  }
  allCurrentQtyValid(): boolean {
    return this.sections.controls.every(section => {
      const currentQty = section.get('currentQty');
      return currentQty?.value !== null && currentQty?.value !== '';
    });
  }




  goBack() {
    this.location.back();
  }

  removeSection(index: number): void {
    const selectedBOQ = this.sections.at(index).get('boqRefNo')?.value;
    if (selectedBOQ) {
      // Remove the selected BOQ from the selected list when a section is removed
      this.selectedBOQNumbers.splice(index, 1);
    }
    this.sections.removeAt(index);
  }

  onBOQSelect(boqNumber: string | null, index: number): void {
    //console.log('Selected BOQ Number:', boqNumber,this.boqOptions);

    if (!boqNumber) return;

    // Store selected BOQ number
    this.selectedBOQNumbers[index] = boqNumber;

    const selectedBOQ = this.boqOptions.find(boq => boq.boqNumber === boqNumber);

    if (selectedBOQ) {
      const sectionGroup = this.sections.at(index) as FormGroup;

      // Set UOM value
      sectionGroup.get('unitOfMeasurement')?.setValue(selectedBOQ.uom);

      const uom = selectedBOQ.uom.toLowerCase();

      const length = sectionGroup.get('length');
      const breadth = sectionGroup.get('breadth');
      const height = sectionGroup.get('height');

      // First: Enable and set all as required
      [length, breadth, height].forEach(control => {
        control?.enable();
        control?.setValidators([Validators.required]);
        control?.updateValueAndValidity();
      });
      //console.log('uomm',uom);

      // Disable fields based on UOM
      if (['months', 'days', 'hrs', 'nos', 'ls', 'each', 'pcs', 'number'].includes(uom)) {
        [length, breadth, height].forEach(control => {
          control?.disable();
          control?.clearValidators();
          control?.updateValueAndValidity();
        });
      } else if (['mt', 'kgs', 'lot', 'm'].includes(uom)) {
        [breadth, height].forEach(control => {
          control?.disable();
          control?.clearValidators();
          control?.updateValueAndValidity();
        });
      } else if (uom === 'm2') {
        height?.disable();
        height?.clearValidators();
        height?.updateValueAndValidity();
      }
    }
  }



  onSubmit(): void {
    //console.log('section',this.sections);
    const obj = this.sections.controls.map(section => ({
      mirid: this.lineNumber,
      currentQty: section.get('currentQty')?.value || 0,
      length:String(section.get('length')?.value || '0'),
      number:String(section.get('number')?.value || '0'),
      breadth:String(section.get('breadth')?.value || '0'),
      height:String(section.get('height')?.value || '0'),
      boqno: section.get('boqRefNo')?.value || '',
      projectNo: this.projectNo,
      quantify: true,
    }));
    //console.log('obj',obj);
    if (this.calculationForm.valid) {
      // Calculate the total quantity
      // this.calculateTotalQuantity();
      this.apiSer.postApi(obj, Apiendpoint.MIRBOQCalculation).subscribe((res) => {
        if(!res.isSuccess) this.toastr.error(res.statusText);
        else{
          this.toastr.success(res.statusText);
           this.router.navigate(['/taskmircalc'], { state: { mirDetails: this.mirDetails } });
        }

      })


      // Log the form data and total quantity
      //console.log('Form Data:', this.calculationForm.value);
      //console.log('Total Quantity:', this.totalQuantity);
      // alert(`Total Quantity: ${this.totalQuantity}`); // Show the total in an alert
    } else {
      //console.log('Form is invalid');
    }
  }

  // onBOQSelect(boqNumber: string | null, index: number): void {
  //   if (boqNumber) {
  //     // Remove the previously selected BOQ for this section (if any)
  //     const previousBOQ = this.selectedBOQNumbers[index];
  //     if (previousBOQ) {
  //       this.selectedBOQNumbers.splice(index, 1);
  //     }

  //     // Add the new BOQ to the selected list
  //     this.selectedBOQNumbers[index] = boqNumber;
  //   }
  // }

  getAvailableBOQOptions(index?: number): { boqNumber: string, uom: string }[] {
    // //debugger;
    //console.log('boq',this.selectedBOQNumbers)
    // Ensure the available options are valid and non-null
    if (!this.boqOptions || this.boqOptions.length === 0) {
      return [];
    }
    //console.log('selected',this.selectedBOQNumbers)
    // Get the currently selected BOQs in other sections
    const selectedBOQs = this.selectedBOQNumbers.filter((boq, i) => i !== index && boq);
    //console.log('boq',selectedBOQs);
    //console.log('boq',this.boqOptions)

    // Filter out the selected BOQs from the available options
    return this.boqOptions.filter(boq => !selectedBOQs.includes(boq.boqNumber));
  }

  calculate() {
    //console.log('Calculation triggered for:', this.selectedMir);
  }
  getImageUrl(relativePath: string): string | any {
    //console.log('rela',relativePath)
    const baseUrl = environment.baseUrl.replace(/\/api\/$/, '/');
    //console.log('rela',baseUrl+relativePath)
    return baseUrl + relativePath
  }


  // Open image in a new tab
  openImage(imageUrl: string): void {
    console.log('dd')
    window.open(imageUrl, '_blank');
  }

  private mapDocumentPaths(paths: string[] | undefined) {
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

}

export interface MirDocument {
  rawUrl: string;
  safeUrl: SafeResourceUrl;
  isPdf: boolean;
}
