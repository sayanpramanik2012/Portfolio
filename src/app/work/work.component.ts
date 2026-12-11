import {
  AfterViewInit, Component, ElementRef, HostListener, Inject,
  OnDestroy, OnInit, PLATFORM_ID, ViewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DatapullerService } from '../service/datapuller.service';

@Component({
  selector: 'app-work',
  standalone: false,
  templateUrl: './work.component.html',
  styleUrl: './work.component.scss',
})
export class WorkComponent implements OnInit, AfterViewInit, OnDestroy {
  projects: any[] = [];
  experiences: any[] = [];

  // MPortfolio view toggle state ('dashboard' | 'reports')
  activeMportfolioView: 'dashboard' | 'reports' = 'dashboard';

  // Catalog category filter state
  activeProjectCategory: string = 'all';
  projectCategories = [
    { id: 'all', label: 'All Systems', icon: 'fas fa-layer-group' },
    { id: 'automation', label: 'Automation & RPA', icon: 'fas fa-robot' },
    { id: 'gaming', label: 'Game Architecture & Sockets', icon: 'fas fa-gamepad' },
    { id: 'desktop', label: 'Desktop & Utilities', icon: 'fas fa-desktop' }
  ];

  setProjectCategory(category: string): void {
    this.activeProjectCategory = category;
  }

  get secondaryProjects(): any[] {
    const featuredTitles = [
      'mportfolio',
      'nowlayer',
      'formatlens',
      'transcript capture for teams'
    ];

    return this.projects.filter(p => {
      const isFeatured = featuredTitles.includes((p.title || '').trim().toLowerCase());
      if (isFeatured) return false;
      if (this.activeProjectCategory === 'all') return true;
      return p.category === this.activeProjectCategory;
    });
  }

  getProjectCount(categoryId: string): number {
    const featuredTitles = [
      'mportfolio',
      'nowlayer',
      'formatlens',
      'transcript capture for teams'
    ];
    const nonFeatured = this.projects.filter(p => !featuredTitles.includes((p.title || '').trim().toLowerCase()));
    if (categoryId === 'all') return nonFeatured.length;
    return nonFeatured.filter(p => p.category === categoryId).length;
  }

  @ViewChild('certificateDialog') private dialog?: ElementRef<HTMLElement>;
  @ViewChild('certificateViewport') private viewport?: ElementRef<HTMLElement>;

  showPopup = false;
  showCertificatePopup = false;
  certificateUrl = '';
  certificateTitle = '';
  certificateType = '';
  zoomLevel = 1;
  isFullscreen = false;
  isDragging = false;

  private drag?: { id: number; x: number; y: number; left: number; top: number };
  private returnFocus?: HTMLElement;
  private revealObserver?: IntersectionObserver;

  constructor(
    private data: DatapullerService,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {}

  ngOnInit(): void {
    this.projects = this.data.getProjects();
    this.experiences = this.data.getExperiences();
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          this.revealObserver?.unobserve(entry.target);
        }
      }
    }, { threshold: 0 });
    document.querySelectorAll('.section-reveal').forEach(el => this.revealObserver?.observe(el));
  }

  ngOnDestroy(): void {
    this.revealObserver?.disconnect();
  }

  handleProjectClick(project: any): void {
    if (project.link) {
      window.open(project.link, '_blank', 'noopener,noreferrer');
    } else if (project.hasCertificate) {
      this.viewCertificate(null, project);
    } else {
      this.showPopup = true;
    }
  }

  closePopup(): void {
    this.showPopup = false;
  }

  viewCertificate(event: MouseEvent | null, item: any): void {
    event?.stopPropagation();
    if (!item.certificateLink) return;

    this.returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : undefined;
    this.certificateTitle = item.company || item.title;
    this.certificateType = item.certificateType || (item.company ? 'Experience Letter' : 'Project Certificate');
    this.certificateUrl = 'assets/' + item.certificateLink;
    this.zoomLevel = 1;
    this.showCertificatePopup = true;
    requestAnimationFrame(() => this.dialog?.nativeElement.querySelector<HTMLElement>('button.close-btn')?.focus());
  }

  closeCertificatePopup(): void {
    if (document.fullscreenElement === this.dialog?.nativeElement) {
      void document.exitFullscreen().catch(() => {});
    }
    this.drag = undefined;
    this.isDragging = false;
    this.isFullscreen = false;
    this.showCertificatePopup = false;
    this.returnFocus?.focus();
  }

  zoomIn(): void { this.setZoom(this.zoomLevel + 0.25); }
  zoomOut(): void { this.setZoom(this.zoomLevel - 0.25); }
  resetZoom(): void { this.setZoom(1); }

  private setZoom(next: number): void {
    const viewport = this.viewport?.nativeElement;
    if (!viewport) return;

    const ratio = next / this.zoomLevel;
    const left = (viewport.scrollLeft + viewport.clientWidth / 2) * ratio - viewport.clientWidth / 2;
    const top = (viewport.scrollTop + viewport.clientHeight / 2) * ratio - viewport.clientHeight / 2;
    this.zoomLevel = next;
    requestAnimationFrame(() => viewport.scrollTo({ left: next === 1 ? 0 : left, top: next === 1 ? 0 : top, behavior: 'instant' }));
  }

  startPan(event: PointerEvent): void {
    if (this.zoomLevel <= 1 || event.button !== 0 || !event.isPrimary) return;
    const viewport = event.currentTarget as HTMLElement;
    // Leave the native scrollbar available when the pointer starts on it.
    const bounds = viewport.getBoundingClientRect();
    if (event.clientX - bounds.left >= viewport.clientWidth ||
        event.clientY - bounds.top >= viewport.clientHeight) return;

    this.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
    this.isDragging = true;
    viewport.setPointerCapture(event.pointerId);
  }

  movePan(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || drag.id !== event.pointerId) return;
    const viewport = event.currentTarget as HTMLElement;
    viewport.scrollLeft = drag.left + drag.x - event.clientX;
    viewport.scrollTop = drag.top + drag.y - event.clientY;
  }

  endPan(event: PointerEvent): void {
    if (this.drag?.id !== event.pointerId) return;
    this.drag = undefined;
    this.isDragging = false;
  }

  async toggleFullscreen(): Promise<void> {
    const dialog = this.dialog?.nativeElement;
    if (!dialog) return;
    if (document.fullscreenElement === dialog) {
      await document.exitFullscreen();
    } else if (this.isFullscreen) {
      this.isFullscreen = false;
    } else {
      this.isFullscreen = true;
      if (dialog.requestFullscreen) {
        try {
          await dialog.requestFullscreen();
        } catch {
          // Keep the viewport-sized CSS layout when native fullscreen is unavailable.
        }
      }
    }
  }

  @HostListener('document:fullscreenchange')
  onFullscreenChange(): void {
    if (this.showCertificatePopup) this.isFullscreen = document.fullscreenElement === this.dialog?.nativeElement;
  }

  @HostListener('document:keydown.tab', ['$event'])
  keepFocusInCertificate(event: KeyboardEvent): void {
    const dialog = this.dialog?.nativeElement;
    if (!this.showCertificatePopup || !dialog) return;

    const controls = Array.from(dialog.querySelectorAll<HTMLElement>('button:not(:disabled), [tabindex="0"]'));
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (!dialog.contains(document.activeElement) ||
        (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (!this.showCertificatePopup || document.fullscreenElement === this.dialog?.nativeElement) return;
    if (this.isFullscreen) {
      this.isFullscreen = false;
    } else {
      this.closeCertificatePopup();
    }
  }

  downloadCertificate(): void {
    const link = document.createElement('a');
    link.href = this.certificateUrl;
    link.download = this.certificateUrl.split('/').pop() || 'certificate.jpg';
    link.click();
  }
}
