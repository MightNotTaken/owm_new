import { CommonModule } from '@angular/common';
import { Component, ElementRef, QueryList, ViewChildren, ChangeDetectorRef } from '@angular/core';
import { SidebarService } from '../../services/sidebar.service';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { SafeHtmlPipe } from '../../pipe/safe-html.pipe';
import { AccentColorPickerComponent } from '../../components/common/accent-color-picker/accent-color-picker.component';
import { combineLatest, Subscription } from 'rxjs';

type NavSubItem = {
  name: string;
  path?: string;
  pro?: boolean;
  new?: boolean;
  children?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

type NavItem = {
  name: string;
  icon: string;
  path?: string;
  new?: boolean;
  subItems?: NavSubItem[];
};

@Component({
  selector: 'app-sidebar',
  imports: [
    CommonModule,
    RouterModule,
    SafeHtmlPipe,
    AccentColorPickerComponent,
  ],
  templateUrl: './app-sidebar.component.html',
})
export class AppSidebarComponent {

  // Main nav items
  navItems: NavItem[] | any = [
    {
      icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 9.5 12 2l9 7.5V21a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z" fill="currentColor" stroke="currentColor" stroke-width="0.5"></path></svg>`,
      name: "Home",
      path: "/",
    },
    {
      icon: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" fill="url(#analysisGrad)"/><defs><linearGradient id="analysisGrad" x1="5" y1="5" x2="19" y2="19"><stop stop-color="#2563eb"/><stop offset="1" stop-color="#a855f7"/></linearGradient></defs></svg>`,
      name: "Analysis",
      subItems: [
        { name: "Energy", path: "/energy" },
        { name: "Water Totalizer", path: "/water-totalizer" },
        { name: "Water Live Flow", path: "/water-live-flow" },
        { name: "Current", path: "/current" },
        { name: "Voltage Pair", path: "/voltage-pair" },
        { name: "Voltage Neutral", path: "/voltage-neutral" },
        { name: "Power", path: "/power" },
        { name: "Power Factor", path: "/power-factor" },
          {
            name: "Comparative Analysis",
            path: "/comparative-analysis",
            new: true,
          },
      ],
    },
  ];
  // Others nav items
  othersItems: NavItem[] | any = [];

  openSubmenu: string | null | number = null;
  subMenuHeights: { [key: string]: number } = {};
  @ViewChildren('subMenu') subMenuRefs!: QueryList<ElementRef>;
  isAccentPanelOpen = false;

  readonly isExpanded$;
  readonly isMobileOpen$;
  readonly isHovered$;

  private subscription: Subscription = new Subscription();

  constructor(
    public sidebarService: SidebarService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.isExpanded$ = this.sidebarService.isExpanded$;
    this.isMobileOpen$ = this.sidebarService.isMobileOpen$;
    this.isHovered$ = this.sidebarService.isHovered$;
  }

  ngOnInit() {
    // Subscribe to router events
    this.subscription.add(
      this.router.events.subscribe(event => {
        if (event instanceof NavigationEnd) {
          this.setActiveMenuFromRoute(this.router.url);
        }
      })
    );

    // Subscribe to combined observables to close submenus when all are false
    this.subscription.add(
      combineLatest([this.isExpanded$, this.isMobileOpen$, this.isHovered$]).subscribe(
        ([isExpanded, isMobileOpen, isHovered]) => {
          if (!isExpanded && !isMobileOpen && !isHovered) {
            // this.openSubmenu = null;
            // this.savedSubMenuHeights = { ...this.subMenuHeights };
            // this.subMenuHeights = {};
            this.cdr.detectChanges();
          } else {
            // Restore saved heights when reopening
            // this.subMenuHeights = { ...this.savedSubMenuHeights };
            // this.cdr.detectChanges();
          }
        }
      )
    );

    // Initial load
    this.setActiveMenuFromRoute(this.router.url);
  }

  ngOnDestroy() {
    // Clean up subscriptions
    this.subscription.unsubscribe();
  }

  isActive(path: string): boolean {
    return this.router.url === path;
  }

  toggleSubmenu(section: string, index: number) {
    const key = `${section}-${index}`;

    if (this.openSubmenu === key) {
      this.openSubmenu = null;
      this.subMenuHeights[key] = 0;
    } else {
      this.openSubmenu = key;

      setTimeout(() => {
        const el = document.getElementById(key);
        if (el) {
          this.subMenuHeights[key] = el.scrollHeight;
          this.cdr.detectChanges(); // Ensure UI updates
        }
      });
    }
  }

  onSidebarMouseEnter() {
    this.isExpanded$.subscribe(expanded => {
      if (!expanded) {
        this.sidebarService.setHovered(true);
      }
    }).unsubscribe();
  }

  private setActiveMenuFromRoute(currentUrl: string) {
    const menuGroups = [
      { items: this.navItems, prefix: 'main' },
      { items: this.othersItems, prefix: 'others' },
    ];

    menuGroups.forEach(group => {
      group.items.forEach((nav: any, i: any) => {
        const matchingPath = this.findMatchingPath(nav.subItems, currentUrl);
        if (matchingPath) {
          const key = `${group.prefix}-${i}`;
          this.openSubmenu = key;

          setTimeout(() => {
            const el = document.getElementById(key);
            if (el) {
              this.subMenuHeights[key] = el.scrollHeight;
              this.cdr.detectChanges(); // Ensure UI updates
            }
          });
        }
      });
    });
  }

  private findMatchingPath(
    subItems: NavSubItem[] | undefined,
    currentUrl: string
  ): string | null {
    if (!subItems) {
      return null;
    }

    for (const subItem of subItems) {
      if (subItem.path === currentUrl) {
        return currentUrl;
      }

      if (subItem.children) {
        for (const child of subItem.children) {
          if (child.path === currentUrl) {
            return currentUrl;
          }
        }
      }
    }

    return null;
  }

  onSubmenuClick() {
    console.log('click submenu');
    this.isMobileOpen$.subscribe(isMobile => {
      if (isMobile) {
        this.sidebarService.setMobileOpen(false);
      }
    }).unsubscribe();
  }  

  openAccentPanel() {
    this.isAccentPanelOpen = true;
  }

  closeAccentPanel() {
    this.isAccentPanelOpen = false;
  }

  
}
