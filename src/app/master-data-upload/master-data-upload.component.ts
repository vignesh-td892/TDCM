import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonModule, DatePipe, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-master-data-upload',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, NgClass],
  templateUrl: './master-data-upload.component.html',
  styleUrl: './master-data-upload.component.scss'
})
export class MasterDataUploadComponent implements OnInit {
  @ViewChild('fileInput') fileReference!: ElementRef<HTMLInputElement>;
  projectList: any[] = [];
  masterList: any[] = ['Employee', 'BOQ'];
  selectedProject: any = '';
  selectedMaster: any = '';
  selectedFile?: File;
  readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes
  uploadLogList : any[] =[];

  constructor(private commonService: CommonService, private toaster: ToastrService) { }

  ngOnInit(): void {
    this.getAllProject();
    this.getUploadLogs();
  }

  // get all project list 
  getAllProject() {
    this.commonService.fetchAllProjects({}, Apiendpoint.getAllProjects).subscribe((res) => {
      this.projectList = res.body?.details;
      console.log(res)
    })
  }

  // capture uploaded file 
  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];

      // Check size ≤ 10MB
      if (file.size > this.MAX_FILE_SIZE) {
        this.toaster.error('File size exceeds 10MB. Please select a smaller file.');
        input.value = '';
        this.selectedFile = undefined;
        return;
      }
      this.selectedFile = file;
    }
  }


  //remove the uploaded file
  removeFile() {
    if (this.fileReference) {
      this.fileReference.nativeElement.value = '';
      this.selectedFile = undefined;
    }
  }

  //upload button validation
  get canUpload(): boolean {
    return !!this.selectedFile && !!this.selectedMaster && !!this.selectedProject;
  }

  //master data file upload
  uploadFile() {

  }

  //get all master uploaded logs
  getUploadLogs(){
    this.commonService.getAllMasterLog(Apiendpoint.masterUploadLog).subscribe((res : any) =>{
      if(res.data.length){
        this.uploadLogList = res.data;
      }
    })
  }


}
