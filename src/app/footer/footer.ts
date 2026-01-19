import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

type FooterLink = {
  label: string;
  routerLink?: any[] | string;
  href?: string;
  target?: string;
  rel?: string;
};

type SocialLink = {
  label: string;
  href: string;
  svg: SafeHtml; // IMPORTANT: SafeHtml, not string
};

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './footer.html',
  styleUrls: ['./footer.scss'],
})
export class Footer {
  year = new Date().getFullYear();

  footerLinks: FooterLink[] = [
    { label: 'About Us', routerLink: ['/about'] },
    { label: 'Contact', routerLink: ['/contact'] },
    { label: 'Privacy Policy', routerLink: ['/privacy'] },
    { label: 'Terms of Service', routerLink: ['/terms'] },
  ];

  socialLinks: SocialLink[];

  constructor(private sanitizer: DomSanitizer) {
    this.socialLinks = [
      {
        label: 'Facebook',
        href: 'https://www.facebook.com/',
        svg: this.svgSafe(`
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.6 1.6-1.6H16.7V4.8c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.5v3H10v8h3.5z"/>
          </svg>
        `),
      },
      {
        label: 'Instagram',
        href: 'https://www.instagram.com/',
        svg: this.svgSafe(`
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9A5.5 5.5 0 0 1 16.5 22h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9z"/>
            <path d="M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>
            <path d="M17.8 6.2a1 1 0 1 1-2 0 1 1 0 0 1 2 0z"/>
          </svg>
        `),
      },
      {
        label: 'TikTok',
        href: 'https://www.tiktok.com/',
        svg: this.svgSafe(`
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M14.5 3c.3 2.6 2.1 4.2 4.5 4.4V10c-1.5-.1-3-.6-4.5-1.6v5.8c0 3.2-2.6 5.8-5.8 5.8S3 17.4 3 14.2s2.6-5.8 5.8-5.8c.4 0 .8 0 1.2.1v2.8c-.4-.1-.8-.2-1.2-.2-1.6 0-3 1.3-3 3s1.3 3 3 3 3-1.3 3-3V3h3.7z"/>
          </svg>
        `),
      },
    ];
  }

  private svgSafe(svg: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(svg);
  }

  trackByHref(_: number, item: { href?: string; routerLink?: any[] | string }) {
    return item.href ?? JSON.stringify(item.routerLink);
  }
}
