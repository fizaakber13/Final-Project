
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-auth-layout',
  templateUrl: './auth-layout.component.html',
  styleUrls: ['./auth-layout.component.css'],
  standalone: false
})
export class AuthLayoutComponent implements OnInit, OnDestroy {
  pageHeading: string = '';
  private destroy$ = new Subject<void>();

  constructor(private router: Router) { }

  ngOnInit(): void {
    this.setPageHeading(this.router.url);

    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe((event: NavigationEnd) => {
      this.setPageHeading(event.urlAfterRedirects);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setPageHeading(url: string): void {
    if (url.includes('/auth/login')) {
      this.pageHeading = 'Sign In';
    } else if (url.includes('/auth/register')) {
      this.pageHeading = 'Register';
    } else {
      this.pageHeading = ''; // Default or empty if not login/register
    }
  }
}
