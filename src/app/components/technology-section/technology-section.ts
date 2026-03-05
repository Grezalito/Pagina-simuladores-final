import { Component, AfterViewInit, ElementRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-technology-section',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './technology-section.html',
  styleUrl: './technology-section.css'
})
export class TechnologySectionComponent implements AfterViewInit {
  private isBrowser: boolean;

  constructor(
    private el: ElementRef,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit() {
    if (this.isBrowser) {
      this.activateAnimations();
    }
  }

  activateAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = parseInt(entry.target.getAttribute('data-delay') || '0');
          setTimeout(() => {
            entry.target.classList.add('animate__active');
          }, delay);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    const animatedElements = this.el.nativeElement.querySelectorAll('.animate-slide-left, .animate-slide-right, .animate__animated');
    animatedElements.forEach((el: Element) => observer.observe(el));
  }
}
