import { AfterViewInit, ElementRef, ViewChild, Component, Output, EventEmitter } from '@angular/core';
import emailjs from '@emailjs/browser';

@Component({
  selector: 'app-contact',
  standalone: false,

  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
})
export class ContactComponent implements AfterViewInit {
  @Output() close = new EventEmitter<void>();

  name: string = '';
  email: string = '';
  message: string = '';
  @ViewChild('dialog') dialog!: ElementRef<HTMLDialogElement>;
  sent = false;
  isLoading = false;
  closing = false;
  error = '';

  ngAfterViewInit() {
    this.dialog.nativeElement.showModal();
  }

  onBackdrop(event: MouseEvent) {
    if (event.target === this.dialog.nativeElement && !this.message && !this.name && !this.email) {
      this.closePopup();
    }
  }

  async closePopup() {
    if (this.closing) return;
    this.closing = true;
    const dialog = this.dialog.nativeElement;
    dialog.classList.add('leaving');
    await Promise.allSettled(dialog.getAnimations({ subtree: true }).map(animation => animation.finished));
    dialog.close();
    this.close.emit();
  }

  async onSubmit() {
    if (this.isLoading || this.sent || this.closing) return;
    if (!this.name.trim() || !this.email.trim() || !this.message.trim()) {
      this.error = 'Please enter your name, email and message.';
      return;
    }
    this.error = '';
    this.isLoading = true;
    try {
      const serviceID = 'service_4hj0lcs';
      const templateID = 'template_lhjotkf';
      const userID = '1Lu8_ljivTRipUC7P';

      const templateParams = {
        from_name: this.name,
        from_email: this.email,
        message: this.message,
      };

      await emailjs.send(serviceID, templateID, templateParams, userID);
      this.sent = true;
      this.dialog.nativeElement.querySelector<HTMLButtonElement>('.dismiss')?.focus();
    } catch {
      this.error = 'Your message didn’t send. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }
}
