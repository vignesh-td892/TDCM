import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pro-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="pro-card" [ngClass]="cardClass">
      <!-- Card Header -->
      <div class="card-header" *ngIf="title || headerActions">
        <div class="header-left">
          <h3 class="card-title">{{ title }}</h3>
          <p class="card-subtitle" *ngIf="subtitle">{{ subtitle }}</p>
        </div>
        <div class="header-right" *ngIf="headerActions">
          <ng-content select="[slot='header-actions']"></ng-content>
        </div>
      </div>

      <!-- Card Body -->
      <div class="card-body" [ngClass]="{ 'no-padding': noPadding }">
        <ng-content></ng-content>
      </div>

      <!-- Card Footer -->
      <div class="card-footer" *ngIf="footerContent">
        <ng-content select="[slot='footer']"></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .pro-card {
      background: white;
      border: 1px solid #E5E7EB;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      transition: all 0.3s ease;
      overflow: hidden;

      &:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        border-color: #D1D5DB;
      }

      &.elevated {
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);

        &:hover {
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
        }
      }

      &.flat {
        box-shadow: none;
        border: 1px solid #F3F4F6;

        &:hover {
          background: #F9FAFB;
        }
      }

      &.outlined {
        background: transparent;
        border: 2px solid #E5E7EB;

        &:hover {
          border-color: #0066CC;
        }
      }
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 20px;
      border-bottom: 1px solid #E5E7EB;
      gap: 16px;

      .header-left {
        flex: 1;
      }

      .header-right {
        display: flex;
        gap: 8px;
      }

      .card-title {
        font-size: 18px;
        font-weight: 600;
        color: #1F2937;
        margin: 0 0 4px 0;
      }

      .card-subtitle {
        font-size: 14px;
        color: #6B7280;
        margin: 0;
      }
    }

    .card-body {
      padding: 20px;

      &.no-padding {
        padding: 0;
      }
    }

    .card-footer {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 16px 20px;
      border-top: 1px solid #E5E7EB;
      background: #F9FAFB;
    }

    @media (max-width: 768px) {
      .card-header {
        flex-direction: column;
        align-items: stretch;

        .header-left, .header-right {
          width: 100%;
        }

        .header-right {
          justify-content: flex-end;
        }
      }

      .card-body {
        padding: 16px;

        &.no-padding {
          padding: 0;
        }
      }

      .card-footer {
        padding: 12px 16px;
      }
    }
  `]
})
export class ProCardComponent {
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() headerActions = false;
  @Input() footerContent = false;
  @Input() noPadding = false;
  @Input() variant: 'elevated' | 'flat' | 'outlined' = 'elevated';

  get cardClass() {
    return this.variant;
  }
}
