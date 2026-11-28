"use client";

import { Slot } from "radix-ui";
import * as React from "react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

type ResponsiveMenuContextValue = { isMobile: boolean; close: () => void };

const ResponsiveMenuContext = React.createContext<ResponsiveMenuContextValue>({
  isMobile: false,
  close: () => undefined,
});
const useResponsiveMenu = () => React.useContext(ResponsiveMenuContext);

function ResponsiveMenu({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile();
  const [open, setOpen] = React.useState(false);
  const Root = isMobile ? Drawer : DropdownMenu;

  return (
    <ResponsiveMenuContext.Provider value={{ isMobile, close: () => setOpen(false) }}>
      <Root open={open} onOpenChange={setOpen}>
        {children}
      </Root>
    </ResponsiveMenuContext.Provider>
  );
}

function ResponsiveMenuTrigger(props: React.ComponentProps<typeof DropdownMenuTrigger>) {
  const Trigger = useResponsiveMenu().isMobile ? DrawerTrigger : DropdownMenuTrigger;

  return <Trigger {...props} />;
}

function ResponsiveMenuContent({
  className,
  title,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent> & { title: string }) {
  if (!useResponsiveMenu().isMobile) {
    return (
      <DropdownMenuContent className={className} {...props}>
        {children}
      </DropdownMenuContent>
    );
  }

  return (
    <DrawerContent>
      <DrawerTitle className="sr-only">{title}</DrawerTitle>
      <DrawerDescription className="sr-only">{title}</DrawerDescription>
      <div className="mx-auto flex w-full max-w-md flex-col px-3 pt-2 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
        {children}
      </div>
    </DrawerContent>
  );
}

type ResponsiveMenuItemProps = Omit<React.ComponentProps<"button">, "onSelect"> & {
  asChild?: boolean;
  onSelect?: (event: Event) => void;
};

function ResponsiveMenuItem({
  className,
  asChild,
  onSelect,
  disabled,
  ...props
}: ResponsiveMenuItemProps) {
  const { isMobile, close } = useResponsiveMenu();

  if (!isMobile) {
    return (
      <DropdownMenuItem
        className={className}
        asChild={asChild}
        onSelect={onSelect}
        disabled={disabled}
        {...(props as React.ComponentProps<typeof DropdownMenuItem>)}
      />
    );
  }

  const Comp = asChild ? Slot.Root : "button";

  function selectThenClose(event: React.MouseEvent<HTMLButtonElement>) {
    onSelect?.(event.nativeEvent);

    if (!event.nativeEvent.defaultPrevented) {
      close();
    }
  }

  return (
    <Comp
      type={asChild ? undefined : "button"}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      onClick={selectThenClose}
      className={cn(
        "flex min-h-11 w-full select-none items-center gap-3 rounded-md px-3 text-left text-base outline-hidden transition-colors active:bg-accent aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground",
        className
      )}
      {...props}
    />
  );
}

function ResponsiveMenuLabel({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuLabel>) {
  if (!useResponsiveMenu().isMobile) {
    return <DropdownMenuLabel className={className} {...props} />;
  }

  return <div className={cn("px-2 py-2", className)} {...props} />;
}

function ResponsiveMenuGroup(props: React.ComponentProps<typeof DropdownMenuGroup>) {
  if (!useResponsiveMenu().isMobile) {
    return <DropdownMenuGroup {...props} />;
  }

  return <div {...props} />;
}

function ResponsiveMenuSeparator({ className }: { className?: string }) {
  if (!useResponsiveMenu().isMobile) {
    return <DropdownMenuSeparator className={className} />;
  }

  return <hr className={cn("my-2 h-px border-0 bg-muted", className)} />;
}

export {
  ResponsiveMenu,
  ResponsiveMenuContent,
  ResponsiveMenuGroup,
  ResponsiveMenuItem,
  ResponsiveMenuLabel,
  ResponsiveMenuSeparator,
  ResponsiveMenuTrigger,
};
