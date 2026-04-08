import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="bg-dark text-light pt-5 pb-3">
      <div class="container">
        <div class="row">
          <div class="col-lg-4 mb-4">
            <h5 class="fw-bold text-uppercase mb-3">TukTak Deal</h5>
            <p class="text-secondary">Premium Jewelry Store specializing in Pearls, Fancy Stones, and Bridal collections. Timeless elegance at your doorstep.</p>
          </div>
          <div class="col-lg-2 mb-4">
            <h5 class="fw-bold mb-3 text-small">Quick Links</h5>
            <ul class="list-unstyled">
              <li><a routerLink="/shop" class="text-secondary text-decoration-none">Shop</a></li>
              <li><a routerLink="/about" class="text-secondary text-decoration-none">Our Story</a></li>
              <li><a routerLink="/contact" class="text-secondary text-decoration-none">Help & Support</a></li>
            </ul>
          </div>
          <div class="col-lg-3 mb-4">
            <h5 class="fw-bold mb-3">Collections</h5>
            <ul class="list-unstyled">
              <li><a routerLink="/shop" [queryParams]="{category: 'Pearls'}" class="text-secondary text-decoration-none">Pearls</a></li>
              <li><a routerLink="/shop" [queryParams]="{category: 'Fancy stones'}" class="text-secondary text-decoration-none">Fancy Stones</a></li>
              <li><a routerLink="/shop" [queryParams]="{category: 'Bridal'}" class="text-secondary text-decoration-none">Bridal Jewelry</a></li>
            </ul>
          </div>
          <div class="col-lg-3 mb-4">
            <h5 class="fw-bold mb-3">Contact Us</h5>
            <p class="text-secondary mb-1"><i class="bi bi-geo-alt me-2"></i> Matuail College Road, Dhaka, Bangladesh</p>
            <p class="text-secondary mb-1"><i class="bi bi-envelope me-2"></i> tuktakdeal7755&#64;gmail.com</p>
            <p class="text-secondary"><i class="bi bi-telephone me-2"></i> +880 1883407755</p>
          </div>
        </div>
        <hr class="mt-4 mb-3 border-secondary">
        <div class="row align-items-center">
          <div class="col-md-6 text-center text-md-start">
            <p class="mb-0 text-secondary">&copy; 2024 TukTak Deal Jewelry. All Rights Reserved.</p>
          </div>
          <div class="col-md-6 text-center text-md-end mt-3 mt-md-0">
            <div class="social-links">
              <a href="https://www.facebook.com/tuktakdealstore/" class="text-light me-3"><i class="bi bi-facebook"></i></a>
              <a href="#" class="text-light me-3"><i class="bi bi-instagram"></i></a>
              <a href="#" class="text-light"><i class="bi bi-twitter-x"></i></a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {}
