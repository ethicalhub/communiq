"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  CalendarDays,
  Users,
  BookOpen,
  Bell,
  Settings,
  LayoutDashboard,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { signOut } from "@/lib/auth-client";
import { siteConfig } from "@/config/site";
import type { Role } from "@/generated/prisma/enums";

type NavItem = { label: string; href: string; icon: React.ElementType };

const baseNav: NavItem[] = [
  { label: "Home", href: "/home", icon: Home },
  { label: "Events", href: "/events", icon: CalendarDays },
  { label: "People", href: "/people", icon: Users },
  { label: "Resources", href: "/resources", icon: BookOpen },
  { label: "Notifications", href: "/notifications", icon: Bell },
];

const dashboardNav: Record<Role, NavItem | null> = {
  ORGANIZER: { label: "Organizer Dashboard", href: "/organizer", icon: LayoutDashboard },
  SPEAKER: { label: "Speaker Dashboard", href: "/speaker", icon: LayoutDashboard },
  ATTENDEE: null,
  ADMIN: { label: "Admin", href: "/admin", icon: LayoutDashboard },
};

type Props = {
  children: React.ReactNode;
  user: { id: string; name: string; email: string; image: string | null };
  role: Role;
};

function NavLinks({ role, onNav }: { role: Role; onNav?: () => void }) {
  const pathname = usePathname();
  const dashItem = dashboardNav[role];
  const items = dashItem ? [...baseNav, dashItem] : baseNav;

  return (
    <nav className="flex flex-col gap-0.5">
      {items.map(({ label, href, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={onNav}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            pathname.startsWith(href)
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-accent hover:text-foreground"
          )}
        >
          <Icon className="h-4 w-4" />
          {label}
        </Link>
      ))}
    </nav>
  );
}

function UserMenu({ user }: { user: Props["user"] }) {
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 rounded-lg p-1 hover:bg-accent">
          <Avatar className="h-7 w-7">
            <AvatarImage src={user.image ?? undefined} alt={user.name} />
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
          <span className="hidden text-sm font-medium lg:block">{user.name}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <div className="px-2 py-1.5">
          <p className="text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={() => signOut({ fetchOptions: { onSuccess: () => { window.location.href = "/"; } } })}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppShell({ children, user, role }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-56 shrink-0 flex-col border-r border-border/40 bg-background lg:flex">
        <div className="flex h-14 items-center px-4">
          <Link href="/home" className="text-lg font-bold">
            {siteConfig.name}
          </Link>
        </div>
        <Separator />
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-3">
          <NavLinks role={role} />
        </div>
        <Separator />
        <div className="p-3">
          <UserMenu user={user} />
        </div>
      </aside>

      {/* Mobile header + sheet */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-border/40 px-4 lg:hidden">
          <Link href="/home" className="text-lg font-bold">
            {siteConfig.name}
          </Link>
          <div className="flex items-center gap-2">
            <UserMenu user={user} />
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-56 p-3">
                <div className="mb-4 flex h-10 items-center">
                  <span className="text-lg font-bold">{siteConfig.name}</span>
                </div>
                <NavLinks role={role} onNav={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
