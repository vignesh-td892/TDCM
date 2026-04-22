import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
import { ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HeaderComponent } from './header/header.component';
import { SidenavComponent } from './sidenav/sidenav.component';
import { ToastrService } from 'ngx-toastr';
import { FooterComponent } from './footer/footer.component';
import { Subscription, timer } from 'rxjs';
import { SpinnerService } from './spinner.service';
import { LoadingService } from './loading.service';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, SidenavComponent, FooterComponent, NgxSpinnerModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  private idleSubscription!: Subscription;
  private idleTimeoutInMs = 10 * 60 * 1000;  // Idle timeout of 10 minutes
  title = 'TDCM-WEB';
  dprForm: FormGroup;
  isSidebarVisible = true;
  sidenavOpen = true;
  isUserDelete = false;
  noFooter = false;
  showLayout = true;  // Flag to show/hide sidenav and header
  login: any;
  noLoadingonlogout: any;
  isLoading = false;  // Loading state for global loading GIF
  navLink: boolean = false;

  constructor(
    private fb: FormBuilder,
    private toast: ToastrService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private spinner: NgxSpinnerService,
    private loadingService: LoadingService
  ) {
    this.dprForm = this.fb.group({
      formSections: this.fb.array([this.createFormSection()])
    });
    this.resetTimer();
  }

  @HostListener('document:mousemove') onMouseMove() {
    this.resetTimer();
  }

  @HostListener('document:keydown') onKeyDown() {
    this.resetTimer();
  }

  ngOnInit(): void {
    // Define routes where the loader should not appear
    const specialRoutes = ['/userdelete', '/privacy-policy', '/app-error404', '/forget-password', '/bim','/acc-deactivate'];
    const loginRoutes = ['/login'];    // Login route
    const logoutRoutes = ['/logout'];  // Logout route
    const noLoaderRoutes = ['/dashboard']; // Routes where loader should not appear
    const calender = ['/calender'];

    // Check current URL on initialization to prevent flash
    const currentUrl = this.router.url.split('?')[0];
    this.navLink = calender.includes(currentUrl);
    this.isUserDelete = specialRoutes.includes(currentUrl);
    this.noFooter = loginRoutes.includes(currentUrl);
    this.showLayout = !loginRoutes.includes(currentUrl);  // Hide layout (sidenav, header) on login page

    // Listen to route changes to show/hide the loading GIF
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        const currentUrl = event.urlAfterRedirects.split('?')[0];

        // this.navLink = calender.includes(event.urlAfterRedirects);

        // // Check if the current route is one of the special routes
        // this.isUserDelete = specialRoutes.includes(event.urlAfterRedirects);
        // this.noFooter = loginRoutes.includes(event.urlAfterRedirects);

        this.navLink = calender.includes(currentUrl);
        this.isUserDelete = specialRoutes.includes(currentUrl);
        this.noFooter = loginRoutes.includes(currentUrl);
        this.showLayout = !loginRoutes.includes(currentUrl);  // Hide layout (sidenav, header) on login page
        // If the route is neither login, logout, nor dashboard, show the loader
        if (!loginRoutes.includes(event.urlAfterRedirects) &&
          !logoutRoutes.includes(event.urlAfterRedirects)
          //  && !noLoaderRoutes.includes(event.urlAfterRedirects)
        ) {
          // this.loadingService.loading$.subscribe((loading) => {
          //   this.isLoading = loading;
          //   // this.cdr.detectChanges();  // Trigger change detection to immediately update the view
          // });
        } else {
          // Prevent loader on login, logout, or dashboard routes
          // this.isLoading = false;
        }
      }
    });



    // Apply the theme based on role stored in sessionStorage
    const roleName = sessionStorage.getItem('roleName');
    if (roleName) {
      this.applyTheme(roleName);  // Apply theme based on role
    }
  }




  // Reset idle timer and log out user if idle
  resetTimer() {
    if (this.idleSubscription) {
      this.idleSubscription.unsubscribe();
    }
    this.idleSubscription = timer(this.idleTimeoutInMs).subscribe(() => {
      this.logout();
    });
  }

  // Logout the user
  logout() {
    localStorage.clear();
    sessionStorage.clear();  // Clear session storage as well
    this.router.navigate(['/login']);
  }

  // Handle form submission logic (currently empty)
  onSubmit() {
    // Handle form submission logic
  }

  // Toggle sidebar visibility
  toggleSidebar() {
    this.sidenavOpen = !this.sidenavOpen;
    this.isSidebarVisible = !this.isSidebarVisible;
  }

  // Create a new form section for DPR (Daily Progress Report)
  createFormSection(): FormGroup {
    return this.fb.group({
      boqNo: ['', Validators.required],
      department: ['', Validators.required],
      activityId: ['', Validators.required],
      description: [''],
      division: [''],
      siteEngineerId: [''],
      empName: [''],
      empRole: ['']
    });
  }

  // Getter for form sections
  get formSections(): FormArray {
    return this.dprForm.get('formSections') as FormArray;
  }

  // Add a new form section
  addFormSection() {
    this.formSections.push(this.createFormSection());
  }

  // Remove a form section by index
  removeFormSection(index: number) {
    if (this.formSections.length > 1) {
      this.formSections.removeAt(index);
    }
  }

  // Apply the theme based on the user's role
  applyTheme(role: string) {
    // Clear any previous theme classes
    document.body.classList.remove(
      'super-admin-theme',
      'qs-engineer-theme',
      'qaqc-engineer-theme',
      'construction-manager-theme',
      'project-manager-theme',
      'qaqc-manager-theme',
      'user-theme',
      'project-director-theme',
      'qs-manager-theme',
      'resource-planner-theme'

    );

    // Apply new theme based on the user's role
    switch (role) {
      // case 'Super Admin':
      //   document.body.classList.add('super-admin-theme');
      //   break;
      case 'QS Engineer':
        document.body.classList.add('qs-engineer-theme');
        break;
      case 'Project Director':
        document.body.classList.add('project-director-theme');
        break;
        case 'Operational Director':
          document.body.classList.add('project-director-theme')
          break;
      case 'Resource Planner':
        document.body.classList.add('resource-planner-theme');
        break;
      case 'QAQC Admin':
        document.body.classList.add('qaqc-engineer-theme');
        break;
      case 'Construction Manager':
        document.body.classList.add('construction-manager-theme');
        break;
      case 'Project Manager':
        document.body.classList.add('project-manager-theme');
        break;
      case 'QAQC Manager':
        document.body.classList.add('qaqc-manager-theme');
        break;
      case 'QS Manager':
        document.body.classList.add('qs-manager-theme');
        break;
      default:
        // document.body.classList.add('user-theme');  // Default theme for other users
        break;
    }
    // Trigger Angular's change detection to update the styles immediately
    // this.cdr.detectChanges();  // Manually trigger change detection
  }
}
