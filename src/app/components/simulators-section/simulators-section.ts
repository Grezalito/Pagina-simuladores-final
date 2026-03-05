import { Component, AfterViewInit, ElementRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-simulators-section',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './simulators-section.html',
  styleUrl: './simulators-section.css'
})
export class SimulatorsSectionComponent implements AfterViewInit {
  private isBrowser: boolean;

  lightboxOpen = false;
  lightboxSrc = '';
  lightboxAlt = '';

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

  openLightbox(src: string, alt: string) {
    this.lightboxSrc = src;
    this.lightboxAlt = alt;
    this.lightboxOpen = true;
    if (this.isBrowser) document.body.style.overflow = 'hidden';
  }

  closeLightbox() {
    this.lightboxOpen = false;
    this.lightboxSrc = '';
    if (this.isBrowser) document.body.style.overflow = '';
  }

  /** 3D magnetic tilt on mouse move */
  onCardMouseMove(event: MouseEvent, card: HTMLElement) {
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rotateX = ((y - cy) / cy) * -7;   // max ±7deg
    const rotateY = ((x - cx) / cx) * 7;

    card.style.transform =
      `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    card.style.transition = 'transform 0.15s ease, box-shadow 0.15s ease';
    card.style.boxShadow = `
      ${rotateY * -2}px ${rotateX * 2}px 40px rgba(0,0,0,0.2),
      0 0 30px rgba(100, 255, 218, 0.12)
    `;
  }

  onCardMouseLeave(card: HTMLElement) {
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    card.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    card.style.boxShadow = '';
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

    const animatedElements = this.el.nativeElement.querySelectorAll('.animate__animated');
    animatedElements.forEach((el: Element) => observer.observe(el));
  }
}
