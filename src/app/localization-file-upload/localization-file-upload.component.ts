import { NgIf } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-localization-file-upload',
  standalone: true,
  imports: [NgIf],
  templateUrl: './localization-file-upload.component.html',
  styleUrl: './localization-file-upload.component.scss'
})
export class LocalizationFileUploadComponent {
  uploadedFile: File | null = null;
  isDragOver = false;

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
    const file = event.dataTransfer?.files[0];
    if (file) this.uploadedFile = file;
  }

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.uploadedFile = input.files[0];
    }
  }

  removeFile() {
    this.uploadedFile = null;
  }

  uploadFile() {
    if (this.uploadedFile) {
      // Here you can handle the actual upload logic
      console.log('Uploading', this.uploadedFile.name);
      alert('File uploaded successfully!');
      this.uploadedFile = null;
    }
  }
}
