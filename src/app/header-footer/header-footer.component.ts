import { Component, HostListener, OnInit, AfterViewInit, ElementRef, ViewChild, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-header-footer',
  standalone: false,

  templateUrl: './header-footer.component.html',
  styleUrl: './header-footer.component.scss',
})
export class HeaderFooterComponent implements OnInit, AfterViewInit {
  activeTab = 'home';
  isMenuOpen = false;
  isScrolled = false;
  showScrollToTop = false;
  showContactPopup = false;
  isDarkMode = false;
  scrollProgress = 0;
  isBrowser: boolean;

  @ViewChild('siteHeader') private siteHeader!: ElementRef<HTMLElement>;
  @ViewChild('mainContent') private mainContent!: ElementRef<HTMLElement>;

  private sections: HTMLElement[] = [];

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit() {
    if (this.isBrowser) {
      this.isDarkMode = localStorage.getItem('theme') === 'dark';
      document.body.classList.toggle('dark-theme', this.isDarkMode);
    }
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    this.sections = Array.from(
      this.mainContent.nativeElement.querySelectorAll<HTMLElement>(':scope > section[id]')
    );
    requestAnimationFrame(() => this.onWindowScroll());
  }

  @HostListener('window:scroll')
  @HostListener('window:resize')
  onWindowScroll() {
    if (this.isBrowser) {
      this.isScrolled = window.pageYOffset > 50;
      this.showScrollToTop = window.pageYOffset > 300;

      const scrolled = window.scrollY;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      this.scrollProgress = total > 0 ? (scrolled / total) * 100 : 0;

      if (!this.sections.length) return;

      // A section becomes active when its start crosses a line below the fixed header.
      const readingLine = Math.max(
        this.siteHeader.nativeElement.getBoundingClientRect().bottom + 24,
        window.innerHeight * 0.2
      );
      let current = this.sections[0].id;
      for (const section of this.sections) {
        if (section.getBoundingClientRect().top > readingLine) break;
        current = section.id;
      }
      this.activeTab = current;
    }
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu() {
    this.isMenuOpen = false;
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    
    if (this.isBrowser) {
      if (this.isDarkMode) {
        document.body.classList.add('dark-theme');
        localStorage.setItem('theme', 'dark');
      } else {
        document.body.classList.remove('dark-theme');
        localStorage.setItem('theme', 'light');
      }
    }
  }

  downloadResume() {
    if (this.isBrowser) {
      // Implement resume download
      const link = document.createElement('a');
      link.href = 'assets/Sayan_Pramanik-31Oct2025.pdf';
      link.download = 'Sayan_Pramanik-31Oct2025.pdf';
      link.click();
    }
  }

  scrollToTop() {
    if (this.isBrowser) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  openContactPopup() {
    this.showContactPopup = true;
  }

  closeContactPopup() {
    this.showContactPopup = false;
  }
}
