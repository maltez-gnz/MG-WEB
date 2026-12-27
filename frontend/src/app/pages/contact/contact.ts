import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { InquiriesService } from '../../core/services/inquiries.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class ContactPage {
  private readonly fb = inject(FormBuilder);
  private readonly inquiriesService = inject(InquiriesService);

  readonly sending = signal(false);
  readonly success = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    message: ['', [Validators.required, Validators.maxLength(2000)]],
    phone: [''],
    subject: [''],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.sending.set(true);
    this.success.set(false);
    this.error.set(null);

    this.inquiriesService.create(this.form.getRawValue()).subscribe({
      next: () => {
        this.sending.set(false);
        this.success.set(true);
        this.form.reset();
      },
      error: () => {
        this.sending.set(false);
        this.error.set('No se pudo enviar el mensaje. Inténtalo de nuevo.');
      },
    });
  }

  get name() {
    return this.form.controls.name;
  }
  get email() {
    return this.form.controls.email;
  }
  get message() {
    return this.form.controls.message;
  }
}