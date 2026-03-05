import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeroSectionComponent } from '../components/hero-section/hero-section';
import { PartnersSectionComponent } from '../components/partners-section/partners-section';
import { SimulatorsSectionComponent } from '../components/simulators-section/simulators-section';
import { TechnologySectionComponent } from '../components/technology-section/technology-section';
import { AdvantagesSectionComponent } from '../components/advantages-section/advantages-section';
import { CtaSectionComponent } from '../components/cta-section/cta-section';
import { ContactSectionComponent } from '../components/contact-section/contact-section';
import { ReviewsSectionComponent } from '../components/reviews-section/reviews-section';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    HeroSectionComponent,
    PartnersSectionComponent,
    SimulatorsSectionComponent,
    TechnologySectionComponent,
    AdvantagesSectionComponent,
    CtaSectionComponent,
    ReviewsSectionComponent,
    ContactSectionComponent
  ],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent { }
