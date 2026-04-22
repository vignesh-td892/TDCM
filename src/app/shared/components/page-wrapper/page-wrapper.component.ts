import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-page-wrapper',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-wrapper">
      <!-- Page Header -->
      <div class="page-header" *ngIf="title || subtitle || headerContent">
        <div class="header-content">
          <h1 class="page-title" *ngIf="title">{{ title }}</h1>
          <p class="page-subtitle" *ngIf="subtitle">{{ subtitle }}</p>
          <ng-content select="[slot='header']"></ng-content>
        </div>
      </div>

      <!-- Page Content -->
      <div class="page-content">
        <ng-content></ng-content>
      </div>

      <!-- Page Footer -->
      <div class="page-footer" *ngIf="footerContent">
        <ng-content select="[slot='footer']"></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .page-wrapper {
      width: 100%;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .page-header {
      background: linear-gradient(135deg, #0066CC, #0052A3);
      color: white;
      padding: 24px 28px;
      border-radius: 12px;
      margin-bottom: 24px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);

      .header-content {
        max-width: 1400px;
        margin: 0 auto;
      }

      .page-title {
        font-size: 28px;
        font-weight: 700;
        margin: 0 0 8px 0;
        letter-spacing: 1px;
      }

      .page-subtitle {
        font-size: 14px;
        opacity: 0.9;
        margin: 0;
      }
    }

    .page-content {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .page-footer {
      margin-top: auto;
      padding: 24px 28px;
      border-top: 1px solid #E5E7EB;
      background: white;
      border-radius: 12px;
      margin-top: 24px;
    }

    @media (max-width: 768px) {
      .page-header {
        padding: 16px 16px;
        margin-bottom: 16px;

        .page-title {
          font-size: 20px;
        }

        .page-subtitle {
          font-size: 12px;
        }
      }

      .page-content {
        padding: 0;
      }

      .page-footer {
        padding: 16px;
        margin-top: 16px;
      }
    }
  `]
})
export class PageWrapperComponent {
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() headerContent = false;
  @Input() footerContent = false;
}
