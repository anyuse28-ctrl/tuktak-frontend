import { Component } from '@angular/core';

@Component({
  standalone: true,
  template: `
    <div class="bg-dark text-white py-5">
      <div class="container text-center py-5">
        <h1 class="display-3 fw-bold mb-4">Our Heritage</h1>
        <p class="lead col-lg-8 mx-auto">TukTak Deal started with a simple belief: every woman deserves to shine with authentic, high-quality jewelry that tells her story.</p>
      </div>
    </div>

    <div class="container py-5 my-5">
      <div class="row align-items-center g-5">
        <div class="col-lg-6">
          <img src="https://i0.wp.com/www.society19.com/wp-content/uploads/2021/06/etsy-jewelry-featured-image-1.jpg" class="img-fluid rounded-5 shadow-lg" alt="Craftsmanship">
        </div>
        <div class="col-lg-6">
          <h2 class="display-5 mb-4">Unmatched Quality</h2>
          <p class="text-muted fs-5 mb-4">We source our pearls directly from freshwater farms and our gemstones from the most prestigious mines in the world. Each piece is handcrafted by artisans with decades of experience.</p>
          <div class="row g-4">
            <div class="col-6">
              <h4 class="fw-bold text-warning">6+</h4>
              <p>Years of Service</p>
            </div>
            <div class="col-6">
              <h4 class="fw-bold text-warning">10k+</h4>
              <p>Happy Customers</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AboutComponent {}
