import Link from "next/link";
import { siteConfig } from "@/config/site";

export function PublicFooter() {
  return (
    <footer className="border-t border-border/40 bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row">
          <div className="max-w-xs">
            <span className="text-lg font-bold">{siteConfig.name}</span>
            <p className="mt-2 text-sm text-muted-foreground">{siteConfig.tagline}</p>
          </div>
          <div className="flex gap-12 text-sm">
            <div className="flex flex-col gap-2">
              <span className="font-medium">Product</span>
              <Link href="#organizers" className="text-muted-foreground hover:text-foreground">For Organizers</Link>
              <Link href="#speakers" className="text-muted-foreground hover:text-foreground">For Speakers</Link>
              <Link href="#attendees" className="text-muted-foreground hover:text-foreground">For Attendees</Link>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-medium">Company</span>
              <Link href="/about" className="text-muted-foreground hover:text-foreground">About</Link>
              <Link href="/privacy" className="text-muted-foreground hover:text-foreground">Privacy</Link>
              <Link href="/terms" className="text-muted-foreground hover:text-foreground">Terms</Link>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-border/40 pt-6 text-sm text-muted-foreground">
          © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
