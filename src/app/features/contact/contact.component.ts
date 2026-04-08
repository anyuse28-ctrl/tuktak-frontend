import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-5">
      <div class="row justify-content-center">
        <div class="col-lg-10">
          <div class="card border-0 shadow-lg overflow-hidden rounded-5">
            <div class="row g-0">
              <div class="col-lg-5 bg-dark text-white p-5">
                <h2 class="fw-bold mb-4">Get in Touch</h2>
                <p class="text-secondary mb-5">Have questions about our collections or need help with an order? We would love to hear from you.</p>
                
                <div class="d-flex gap-4 mb-4">
                  <i class="bi bi-geo-alt fs-4 text-warning"></i>
                  <div>
                    <h6 class="mb-1">Address</h6>
                    <p class="small text-secondary">123 Jewelry Ave, Gem District, NY 10001</p>
                  </div>
                </div>
                
                <div class="d-flex gap-4 mb-4">
                  <i class="bi bi-envelope fs-4 text-warning"></i>
                  <div>
                    <h6 class="mb-1">Email</h6>
                    <p class="small text-secondary">support&#64;tuktak.com</p>
                  </div>
                </div>

                <div class="mt-auto">
                   <div class="social-links d-flex gap-3">
                    <a href="#" class="btn btn-outline-light btn-sm"><i class="bi bi-facebook"></i></a>
                    <a href="#" class="btn btn-outline-light btn-sm"><i class="bi bi-instagram"></i></a>
                   </div>
                </div>
              </div>
              <div class="col-lg-7 p-5">
                @if (!submitted()) {
                  <form (submit)="submit()">
                    <div class="row g-3">
                      <div class="col-md-6">
                        <label class="form-label">Full Name</label>
                        <input type="text" class="form-control" placeholder="John Doe" required>
                      </div>
                      <div class="col-md-6">
                        <label class="form-label">Email</label>
                        <input type="email" class="form-control" placeholder="john&#64;example.com" required>
                      </div>
                      <div class="col-12">
                        <label class="form-label">Subject</label>
                        <input type="text" class="form-control" required>
                      </div>
                      <div class="col-12">
                        <label class="form-label">Message</label>
                        <textarea class="form-control" rows="5" placeholder="How can we help?" required></textarea>
                      </div>
                      <div class="col-12 mt-4">
                        <button class="btn btn-warning w-100 py-3 rounded-pill fw-bold">Send Message</button>
                      </div>
                    </div>
                  </form>
                } @else {
                  <div class="text-center py-5">
                    <i class="bi bi-send-check text-success display-1 mb-4"></i>
                    <h3>Message Sent!</h3>
                    <p class="text-muted">We will get back to you within 24 hours.</p>
                    <button (click)="submitted.set(false)" class="btn btn-outline-dark mt-3 px-4">Send another</button>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ContactComponent {
  submitted = signal(false);
  submit() {
    this.submitted.set(true);
  }
}
