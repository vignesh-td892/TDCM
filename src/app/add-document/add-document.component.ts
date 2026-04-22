import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonService } from '../services/common.service';
import { ToastrService } from 'ngx-toastr';
import { Apiendpoint } from '../api/apiendpoint';

@Component({
  selector: 'app-add-document',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule],
  templateUrl: './add-document.component.html',
  styleUrl: './add-document.component.scss'
})
export class AddDocumentComponent implements OnInit {

  uploadedFiles: File[] = [];
  isDragOver = false;

  constructor(private commonService: CommonService, private toasterService: ToastrService) { }

  ngOnInit(): void {

  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
  }

  onFileDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
    const files = event.dataTransfer?.files;
    if (files) {
      this.addFiles(files);
    }
  }

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.addFiles(input.files);
      console.log(this.uploadedFiles)
    }
  }

  addFiles(fileList: FileList) {
    const newFiles = Array.from(fileList);
    newFiles.forEach(file => {
      if (!this.uploadedFiles.find(f => f.name === file.name && f.size === file.size)) {
        this.uploadedFiles.push(file);
      }
    });
  }

  removeFile(index: number) {
    this.uploadedFiles.splice(index, 1);
  }

  uploadFiles() {
    debugger;
    if (this.uploadedFiles.length > 0) {
      const formData = new FormData();
      for (let i = 0; i < this.uploadedFiles.length; i++) {
        const file = this.uploadedFiles[i];
        formData.append('documents', file, file.name);
      }
      const projectNumber = sessionStorage.getItem('projectNumber');
      this.commonService.uploadFileForQswithType(Apiendpoint.uploadQsFileUpload, projectNumber,'qs', formData).subscribe((res: any) => {
        console.log(res.statusText);
        if(res.isSuccess){
          this.toasterService.success('Document uploaded successfully.');
          this.uploadedFiles = [];
        }
        else{
           this.toasterService.error('Failed to upload document.');
        }
      })
    }
  }
}
