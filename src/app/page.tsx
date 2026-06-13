import { PublicNav } from "@/components/layout/PublicNav";
import { PublicFooter } from "@/components/layout/PublicFooter";
import Link from "next/link";
import { ArrowRight, Users, BookOpen, Sparkles, Zap, MessageSquare, Network, BarChart3, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

function Hero() {
  return (
    <section className="relative overflow-hidden bg-background py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-150 w-150 -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />
      </div>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="secondary" className="mb-6 gap-1.5">
            <Sparkles className="h-3 w-3" />
            AI-powered community platform
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Where events become{" "}
            <span className="relative inline-block">
              lasting communities
              <span className="absolute -bottom-1 left-0 h-0.5 w-full bg-primary/30" />
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
            Communiq preserves the conversations, connections, and knowledge from every event — so your community stays alive long after the final session ends.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" asChild className="gap-2 px-8">
              <Link href="/auth/sign-up">
                Start your community <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="#how-it-works">See how it works</Link>
            </Button>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">Free to get started · No credit card required</p>
        </div>
      </div>
    </section>
  );
}

function ProblemStrip() {
  return (
    <section className="border-y border-border/40 bg-muted/30">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-3 sm:divide-x sm:divide-border/40">
          {[
            { stat: "94%", text: "of event connections are never followed up on" },
            { stat: "< 48h", text: "before the knowledge from a talk is forgotten" },
            { stat: "0", text: "persistent communities formed from most events" },
          ].map((item) => (
            <div key={item.stat} className="px-6 text-center first:pl-0 last:pr-0 sm:text-left">
              <div className="text-3xl font-bold">{item.stat}</div>
              <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-lg font-medium">The event ends. The relationships shouldn&apos;t.</p>
      </div>
    </section>
  );
}

function MatchCardPreview() {
  return (
    <Card className="mx-auto max-w-sm shadow-lg">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">SR</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">Sarah Reyes</p>
              <p className="text-sm text-muted-foreground">Product Lead · Stripe</p>
            </div>
          </div>
          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50">87% match</Badge>
        </div>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
          Both of you attended <span className="font-medium text-foreground">ProductConf 2024</span> and engaged with the same 3 talks on AI product strategy.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {["AI Strategy", "Product-led Growth", "B2B SaaS"].map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
          ))}
        </div>
        <div className="mt-4 rounded-md bg-muted/50 p-3 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Suggested opener: </span>
          &ldquo;I saw you asked about AI roadmap prioritisation in the Q&amp;A — I&apos;ve been wrestling with the same question.&rdquo;
        </div>
        <div className="mt-4 flex gap-2">
          <Button size="sm" className="flex-1">Connect</Button>
          <Button size="sm" variant="outline" className="flex-1">Save for later</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function MatchmakingSection() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
          <div>
            <Badge variant="secondary" className="mb-4">Relationship discovery</Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Matches based on shared context, not random algorithms
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Every recommendation is grounded in what you actually did together — the sessions you attended, discussions you joined, questions you asked.
            </p>
            <div className="mt-8 space-y-4">
              {[
                { icon: Zap, label: "Shared event context", desc: "People who attended the same sessions as you" },
                { icon: MessageSquare, label: "Discussion overlap", desc: "People actively engaging with the same ideas" },
                { icon: BookOpen, label: "Shared resources", desc: "People saving the same talks and materials" },
                { icon: Sparkles, label: "AI-enriched explanations", desc: "Why you should meet, in plain language" },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{label}</p>
                    <p className="text-sm text-muted-foreground">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <MatchCardPreview />
          </div>
        </div>
      </div>
    </section>
  );
}

function ForOrganizers() {
  return (
    <section id="organizers" className="bg-muted/30 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
          <div>
            <Badge variant="secondary" className="mb-4">For Organizers</Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Your event doesn&apos;t end at close. Your community just got started.
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Every event you run on Communiq automatically becomes a persistent community hub. Attendees keep coming back for the knowledge, connections, and conversation.
            </p>
            <ul className="mt-8 space-y-3 text-sm">
              {[
                "Community intelligence dashboard with participation trends",
                "Networking clusters and attendee overlap insights",
                "Post-event resource hub with AI-generated recaps",
                "Moderation tools and discussion prompts",
                "Retention indicators — see who's still engaged",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </ul>
            <Button className="mt-8 gap-2" asChild>
              <Link href="/auth/sign-up">Start as an organizer <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: BarChart3, title: "Community Intelligence", desc: "Understand what resonated, who's engaged, and what your community cares about most." },
              { icon: Network, title: "Networking Clusters", desc: "See how attendees are connecting and which groups are forming naturally." },
              { icon: Users, title: "Retention Tracking", desc: "Identify your most engaged members and the topics keeping them coming back." },
              { icon: Sparkles, title: "AI Recaps", desc: "Automatically generated summaries, key takeaways, and highlight reels." },
            ].map(({ icon: Icon, title, desc }) => (
              <Card key={title} className="p-5">
                <Icon className="h-6 w-6 text-primary" />
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ForSpeakers() {
  return (
    <section id="speakers" className="py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary" className="mb-4">For Speakers</Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Your talk is the start of the conversation, not the end of it
          </h2>
          <p className="mt-4 text-muted-foreground">
            See who engaged with your ideas, answer follow-up questions, share resources, and find collaborators.
          </p>
        </div>
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { title: "Audience questions", desc: "See every question asked — before, during, and after your talk — ranked by engagement." },
            { title: "Engaged attendees", desc: "Find out who engaged most deeply with your talk and ideas." },
            { title: "Follow-up opportunities", desc: "AI-surfaced suggestions for who to connect with based on shared interests." },
            { title: "Resource sharing", desc: "Upload slides, repos, and reading lists that attendees can access forever." },
            { title: "Continued discussion", desc: "Keep the conversation alive with threaded discussions linked to your sessions." },
            { title: "Collaborator discovery", desc: "Find professionals working on the same problems you care about." },
          ].map(({ title, desc }) => (
            <div key={title} className="rounded-xl border border-border/60 p-5 hover:border-border transition-colors">
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ForAttendees() {
  return (
    <section id="attendees" className="bg-muted/30 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
          <div>
            <Badge variant="secondary" className="mb-4">For Attendees</Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              The event was the introduction. This is the relationship.
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Come back to every community you joined and find it still alive — with new discussions, curated resources, and people worth knowing.
            </p>
            <div className="mt-8 space-y-3">
              {[
                "People you should meet — matched to your exact interests and event history",
                "AI-generated recaps and key takeaways from every session",
                "Post-event resource library with slides, recordings, and links",
                "Threaded discussions that evolve after the event ends",
                "Connection history across every community you've been part of",
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <Star className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <p className="text-sm text-muted-foreground">{item}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-border/60 bg-background p-6">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">When you return after the event</p>
            <blockquote className="mt-4 text-xl font-medium leading-relaxed">
              &ldquo;This community still feels alive.&rdquo;
            </blockquote>
            <p className="mt-3 text-sm text-muted-foreground">
              New discussions have started. Three people matched to your exact interests joined last week. The speaker just shared a follow-up resource.
            </p>
            <div className="mt-6 flex items-center gap-3 rounded-lg bg-muted/50 p-3">
              <div className="flex -space-x-2">
                {["A", "B", "C"].map((l) => (
                  <Avatar key={l} className="h-8 w-8 border-2 border-background">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">{l}</AvatarFallback>
                  </Avatar>
                ))}
              </div>
              <p className="text-sm">
                <span className="font-medium">4 new people</span>{" "}
                <span className="text-muted-foreground">matched to your profile this week</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary" className="mb-4">How it works</Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Three steps. Infinite connections.</h2>
        </div>
        <div className="mt-16 grid gap-8 sm:grid-cols-3">
          {[
            { step: "01", title: "Join an event", desc: "Your organizer sets up the community hub before the event. You join, complete your profile, and signal your interests and goals." },
            { step: "02", title: "Engage and participate", desc: "Ask questions, join discussions, save resources, react to sessions. Every action builds a picture of what you care about." },
            { step: "03", title: "Community stays alive", desc: "After the event ends, Communiq keeps surfacing relevant people, discussions, and resources matched to your exact interests." },
          ].map(({ step, title, desc }) => (
            <div key={step}>
              <div className="text-5xl font-bold text-muted/60">{step}</div>
              <h3 className="mt-3 text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="border-t border-border/40 bg-primary py-24 sm:py-32 text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">Ready to build a community that lasts?</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg opacity-80">Start free. Run your first event. Watch the community grow after it ends.</p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button size="lg" variant="secondary" asChild className="gap-2 px-8">
            <Link href="/auth/sign-up">Get started free <ArrowRight className="h-4 w-4" /></Link>
          </Button>
          <Button size="lg" variant="ghost" asChild className="border border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10">
            <Link href="#organizers">Learn more for organizers</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicNav />
      <main className="flex-1">
        <Hero />
        <ProblemStrip />
        <MatchmakingSection />
        <ForOrganizers />
        <ForSpeakers />
        <ForAttendees />
        <HowItWorks />
        <FinalCTA />
      </main>
      <PublicFooter />
    </div>
  );
}
