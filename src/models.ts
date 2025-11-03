export interface AdCreative {
  headline: string;
  body: string;
  cta: string;
  imagePrompt: string;
}

export interface AdSize {
  width: number;
  height: number;
  name: string;
}

export interface BannerAd {
  size: AdSize;
  creative: AdCreative;
  imageUrl: string;
}
