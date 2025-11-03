import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GeminiService } from './services/gemini.service';
import { BannerAd, AdSize, AdCreative } from './models';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule]
})
export class AppComponent {
  private geminiService = inject(GeminiService);

  // Component State
  productDescription = signal<string>('A premium, reusable water bottle made from stainless steel. Keeps drinks cold for 24 hours and hot for 12. Available in 5 stylish colors.');
  productUrl = signal<string>('https://example.com/water-bottle');
  imageAspectRatio = signal<string>('1:1');
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);
  generatedAds = signal<BannerAd[]>([]);
  
  readonly standardAdSizes: AdSize[] = [
    { width: 300, height: 250, name: 'Medium Rectangle' },
    { width: 728, height: 90, name: 'Leaderboard' },
    { width: 160, height: 600, name: 'Wide Skyscraper' },
    { width: 300, height: 600, name: 'Half Page' },
    { width: 320, height: 50, name: 'Mobile Leaderboard' },
  ];

  readonly aspectRatios = [
    { value: '1:1', label: 'Square (1:1)' },
    { value: '16:9', label: 'Widescreen (16:9)' },
    { value: '9:16', label: 'Vertical (9:16)' },
    { value: '4:3', label: 'Landscape (4:3)' },
    { value: '3:4', label: 'Portrait (3:4)' },
  ];
  
  async generateAds() {
    if (this.isLoading() || !this.productDescription() || !this.productUrl()) {
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);
    this.generatedAds.set([]);

    try {
      // Step 1: Generate Ad Creative (Text + Image Prompt)
      const creative = await this.geminiService.generateAdContent(
        this.productDescription(),
        this.productUrl()
      );

      // Step 2: Generate Ad Image
      const imageUrl = await this.geminiService.generateAdImage(
        creative.imagePrompt,
        this.imageAspectRatio()
      );

      // Step 3: Combine creative and image into banner ads for all sizes
      const ads = this.standardAdSizes.map(size => ({
        size,
        creative,
        imageUrl,
      }));
      this.generatedAds.set(ads);

    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      this.error.set(`Failed to generate ads. Please try again. Error: ${errorMessage}`);
    } finally {
      this.isLoading.set(false);
    }
  }

  isFormInvalid(): boolean {
    return !this.productDescription().trim() || !this.productUrl().trim();
  }
}
