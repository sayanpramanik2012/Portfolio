import { products } from '../products';
import {
  AfterViewInit, ChangeDetectorRef, Component, ElementRef, HostListener, Inject,
  OnDestroy, OnInit, PLATFORM_ID, ViewChild, ViewChildren, QueryList,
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
  readonly products = products;
  @ViewChild('deck') private deck!: ElementRef<HTMLElement>;
  readonly views = products.map(() => 0);
  featuredIndex = 0;
  slideBack = false;
  deckDrag: { id: number; x: number; width: number; card: HTMLElement } | null = null;
  private outgoing?: Animation;

  depth(index: number): number {
    return (index - this.featuredIndex + products.length) % products.length;
  }

  private sheet(index: number): HTMLElement {
    return this.deck.nativeElement.children[index] as HTMLElement;
  }

  selectProject(index: number, backwards = index < this.featuredIndex): void {
    const next = (index + products.length) % products.length;
    if (next === this.featuredIndex || this.deckDrag) return;

    const front = this.sheet(this.featuredIndex);
    const start = getComputedStyle(front).transform;
    this.outgoing?.cancel();
    this.slideBack = backwards;
    this.featuredIndex = next;
    front.style.removeProperty('transform');

    // Keep the departing sheet above the deck while its successor rises underneath.
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const direction = backwards ? 1 : -1;
      const exit = 'translateX(' + direction * 90 + '%) rotate(' + direction * 13 + 'deg)';
      this.outgoing = front.animate([
        { transform: start, opacity: 1, zIndex: 8 },
        { transform: exit, opacity: 0, zIndex: 8, offset: .64 },
        // Rejoin the stack only after the sheet has cleared the foreground.
        { transform: 'scale(.88)', opacity: 0, zIndex: 0, offset: .65 },
        { opacity: 1, zIndex: 0 }
      ], { duration: 620, easing: 'cubic-bezier(.32,.5,.36,1)' });
    }
  }

  grab(event: PointerEvent): void {
    if (!event.isPrimary || event.button !== 0 || this.deckDrag) return;
    const deck = this.deck.nativeElement;
    this.deckDrag = { id: event.pointerId, x: event.clientX, width: deck.clientWidth, card: this.sheet(this.featuredIndex) };
    deck.setPointerCapture(event.pointerId);
  }

  move(event: PointerEvent): void {
    const deckDrag = this.deckDrag;
    if (!deckDrag || event.pointerId !== deckDrag.id) return;
    const fraction = Math.max(-.68, Math.min(.68, (event.clientX - deckDrag.x) / deckDrag.width));
    const target = this.sheet((this.featuredIndex + (fraction < 0 ? 1 : products.length - 1)) % products.length);
    if (!target.classList.contains('rising')) {
      this.deck.nativeElement.querySelector('.rising')?.classList.remove('rising');
      target.classList.add('rising');
    }
    deckDrag.card.style.transform = 'translateX(' + fraction * 100 + '%) rotate(' + fraction * 12 + 'deg)';
  }

  release(event: PointerEvent): void {
    const deckDrag = this.deckDrag;
    if (!deckDrag || event.pointerId !== deckDrag.id) return;
    const dx = event.clientX - deckDrag.x;
    if (Math.abs(dx) < Math.min(64, deckDrag.width * .14)) {
      this.cancel(event);
      return;
    }
    this.deckDrag = null;
    this.selectProject(this.featuredIndex + (dx < 0 ? 1 : -1));
    this.deck.nativeElement.querySelector('.rising')?.classList.remove('rising');
  }

  cancel(event: PointerEvent): void {
    if (event.pointerId !== this.deckDrag?.id) return;
    this.deckDrag.card.style.removeProperty('transform');
    this.deck.nativeElement.querySelector('.rising')?.classList.remove('rising');
    this.deckDrag = null;
  }

  galleryKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    this.selectProject(this.featuredIndex + (event.key === 'ArrowRight' ? 1 : -1));
    const picker = (event.currentTarget as HTMLElement).querySelector('.project-picker');
    if (picker?.contains(event.target as Node)) {
      picker.querySelectorAll('button')[this.featuredIndex]?.focus({ preventScroll: true });
    }
  }
  secondaryProjects: any[] = [];
  @ViewChild('careerIndex') private careerIndex!: ElementRef<HTMLElement>;
  private indexSize?: ResizeObserver;
  @ViewChildren('employer') private employerElements!: QueryList<ElementRef<HTMLElement>>;
  employers: { id: string; name: string; roles: any[] }[] = [];
  activeEmployer = 0;

  @HostListener('window:scroll')
  @HostListener('window:resize')
  updateEmployer(): void {
    if (!this.employerElements?.length) return;
    const line = window.innerHeight * .32;
    let active = 0;
    this.employerElements.forEach((element, i) => {
      if (element.nativeElement.getBoundingClientRect().top <= line) active = i;
    });
    this.activeEmployer = active;
  }



  @ViewChild('certificateDialog') private dialog?: ElementRef<HTMLElement>;
  @ViewChild('certificateViewport') private viewport?: ElementRef<HTMLElement>;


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
    private changes: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {}

  ngOnInit(): void {
    this.secondaryProjects = this.data.getProjects().filter(project =>
      !this.products.some(product => project.title.toLowerCase().startsWith(product.name.toLowerCase()))
    );
    for (const role of this.data.getExperiences()) {
      let employer = this.employers.find(group => group.name === role.company);
      if (!employer) {
        const id = role.company.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
        employer = { id, name: role.company, roles: [] };
        this.employers.push(employer);
      }
      employer.roles.push(role);
    }
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    // Leave room for the sticky index even when the final company has only one role.
    const index = this.careerIndex.nativeElement;
    const measure = () => this.employerElements.last?.nativeElement.style
      .setProperty('--index-height', index.offsetHeight + 'px');
    measure();
    this.indexSize = new ResizeObserver(measure);
    this.indexSize.observe(index);
    requestAnimationFrame(() => this.updateEmployer());
    if (CSS.supports('animation-timeline: view()')) return;
    this.revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('revealed', entry.isIntersecting);
    });
    document.querySelectorAll('.section-reveal').forEach(el => this.revealObserver?.observe(el));
  }

  ngOnDestroy(): void {
    this.outgoing?.cancel();
    this.indexSize?.disconnect();
    this.revealObserver?.disconnect();
  }

  viewCertificate(event: MouseEvent | null, item: any): void {
    event?.stopPropagation();
    if (!item.certificateLink) return;

    this.returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : undefined;
    this.certificateTitle = item.certificateIssuer || item.company || item.title;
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

    // The zoom controls can wrap on narrow screens, changing the viewport height.
    const centerX = (viewport.scrollLeft + viewport.clientWidth / 2) / viewport.scrollWidth;
    const centerY = (viewport.scrollTop + viewport.clientHeight / 2) / viewport.scrollHeight;
    this.zoomLevel = next;
    this.changes.detectChanges();
    viewport.scrollTo({
      left: next === 1 ? 0 : centerX * viewport.scrollWidth - viewport.clientWidth / 2,
      top: next === 1 ? 0 : centerY * viewport.scrollHeight - viewport.clientHeight / 2,
      behavior: 'instant'
    });
  }

  startPan(event: PointerEvent): void {
    if (this.zoomLevel <= 1 || event.button !== 0 || !event.isPrimary) return;
    const viewport = event.currentTarget as HTMLElement;
    // Leave the native scrollbar available when the pointer starts on it.
    const bounds = viewport.getBoundingClientRect();
    if (event.clientX - bounds.left >= viewport.clientWidth ||
        event.clientY - bounds.top >= viewport.clientHeight) return;

    event.preventDefault();
    viewport.focus({ preventScroll: true });
    this.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
    this.isDragging = true;
    viewport.setPointerCapture(event.pointerId);
  }

  movePan(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || drag.id !== event.pointerId) return;
    const viewport = event.currentTarget as HTMLElement;
    if (event.pointerType === 'mouse' && !(event.buttons & 1)) {
      this.endPan(event);
      return;
    }
    // Preserve subpixel movement, but discard overshoot at each edge.
    drag.left = Math.max(0, Math.min(viewport.scrollWidth - viewport.clientWidth, drag.left + drag.x - event.clientX));
    drag.top = Math.max(0, Math.min(viewport.scrollHeight - viewport.clientHeight, drag.top + drag.y - event.clientY));
    drag.x = event.clientX;
    drag.y = event.clientY;
    viewport.scrollTo({ left: drag.left, top: drag.top, behavior: 'instant' });
  }

  endPan(event: PointerEvent): void {
    if (this.drag?.id !== event.pointerId) return;
    const viewport = event.currentTarget as HTMLElement;
    if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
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
