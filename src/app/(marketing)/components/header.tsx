"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Menu, LogOut, LinkIcon } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import type { Session } from "@/server/auth/auth";
import { useRouter } from "next/navigation";
import ThemeToggle from "@/components/theme-toggle";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";

interface Props {
  session: Session | null;
}

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

export default function Header({ session }: Props) {
  const router = useRouter();
  const isScrolled = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 10,
    () => false
  );
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition duration-300 ease-in-out ${
        isScrolled
          ? "bg-background/80 backdrop-blur-md shadow-sm border-b border-border/40"
          : ""
      }`}>
      <div className="max-w-6xl mx-auto flex h-16 md:h-20 items-center justify-between px-5 sm:px-6">
        {/* Logo & Brand */}
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <LinkIcon className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">ruka</span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <Link
            href="#features"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Features
          </Link>
          <Link
            href="#how-it-works"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            How It Works
          </Link>
          <Link
            href="#analytics"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Analytics
          </Link>
          <Link
            href="#pricing"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Pricing
          </Link>
        </nav>

        {/* Desktop Action Buttons */}
        <div className="hidden md:flex items-center gap-4">
          <ThemeToggle />
          {session ? (
            <>
              <Button
                variant="outline"
                onClick={() =>
                  signOut({
                    fetchOptions: {
                      onSuccess: () => {
                        router.refresh();
                      },
                    },
                  })
                }
                className="flex items-center rounded-full">
                <LogOut className="mr-1 w-4 h-4" />
                Sign out
              </Button>
              <Button
                className="bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 dark:from-blue-500 dark:to-teal-400 text-white"
                render={<Link href="/dashboard" />}
                nativeButton={false}>Get Started</Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                className="text-muted-foreground hover:text-foreground"
                render={<Link href="/sign-in" />}
                nativeButton={false}>Sign In</Button>
              <Button
                className="bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 dark:from-blue-500 dark:to-teal-400 text-white"
                render={<Link href="/dashboard" />}
                nativeButton={false}>Get Started</Button>
            </>
          )}
        </div>

        {/* Mobile Menu Button using Sheet */}
        <div className="md:hidden flex items-center gap-2">
          <ThemeToggle />
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger render={<Button
              size="sm"
              variant="ghost"
              className="text-foreground/70 hover:text-foreground" />}>
              <span className="sr-only">Toggle menu</span>
              <Menu className="w-6 h-6" />
            </SheetTrigger>
            <SheetContent side="right" className="w-full max-w-sm p-0">
              <div className="flex flex-col h-full p-6 overflow-y-auto">
                {/* Mobile Header */}
                <SheetHeader className="mb-8">
                  <div className="flex items-center justify-between">
                    <Link
                      href="/"
                      className="flex items-center gap-3"
                      onClick={() => setIsOpen(false)}>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                        <LinkIcon className="h-5 w-5" />
                      </div>
                      <SheetTitle className="text-xl font-bold tracking-tight">
                        ruka
                      </SheetTitle>
                    </Link>
                  </div>
                </SheetHeader>

                {/* Mobile Nav Links */}
                <nav className="flex flex-col gap-6 mb-8">
                  <SheetClose
                    render={<Link
                      href="#features"
                      className="text-lg font-medium text-muted-foreground hover:text-foreground transition-colors" />}
                    nativeButton={false}>Features
                                        </SheetClose>
                  <SheetClose
                    render={<Link
                      href="#how-it-works"
                      className="text-lg font-medium text-muted-foreground hover:text-foreground transition-colors" />}
                    nativeButton={false}>How It Works
                                        </SheetClose>
                  <SheetClose
                    render={<Link
                      href="#analytics"
                      className="text-lg font-medium text-muted-foreground hover:text-foreground transition-colors" />}
                    nativeButton={false}>Analytics
                                        </SheetClose>
                  <SheetClose
                    render={<Link
                      href="#pricing"
                      className="text-lg font-medium text-muted-foreground hover:text-foreground transition-colors" />}
                    nativeButton={false}>Pricing
                                        </SheetClose>
                </nav>

                {/* Mobile Action Buttons */}
                <div className="flex flex-col gap-3 mt-auto">
                  {session ? (
                    <SheetClose render={<Button
                      onClick={() => {
                        signOut({
                          fetchOptions: { onSuccess: () => router.refresh() },
                        });
                      }}
                      className="w-full flex items-center justify-center" />}>
                      <LogOut className="mr-2 w-4 h-4" />
                      Sign out
                    </SheetClose>
                  ) : (
                    <>
                      <SheetClose render={<Button
                        variant="outline"
                        render={<Link href="/sign-in" />}
                        className="w-full"
                        nativeButton={false} />}>
                        <Link href="/sign-in">Sign In</Link>
                      </SheetClose>
                      <SheetClose render={<Button
                        className="w-full bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 dark:from-blue-500 dark:to-teal-400 text-white"
                        render={<Link href="/dashboard" />}
                        nativeButton={false} />}>
                        <Link href="/dashboard">Get Started</Link>
                      </SheetClose>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
