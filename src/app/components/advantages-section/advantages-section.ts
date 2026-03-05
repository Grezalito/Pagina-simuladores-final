import { Component, AfterViewInit, ElementRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-advantages-section',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './advantages-section.html',
  styleUrl: './advantages-section.css'
})
export class AdvantagesSectionComponent implements AfterViewInit {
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
          const animationClass = entry.target.getAttribute('data-animation');
          const delay = parseInt(entry.target.getAttribute('data-delay') || '0');

          setTimeout(() => {
            if (animationClass) entry.target.classList.add(animationClass);
            entry.target.classList.add('animate__active');
          }, delay);

          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    const animatedElements = this.el.nativeElement.querySelectorAll('.timeline-item, .animate__animated');
    animatedElements.forEach((el: Element) => observer.observe(el));
  }
}
