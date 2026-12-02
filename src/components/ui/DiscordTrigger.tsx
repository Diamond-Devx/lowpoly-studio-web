"use client";

import React from "react";
import { useDiscordModal } from "@/context/DiscordModalContext";
import { Button } from "@/components/ui/Button";

type ButtonProps = React.ComponentProps<typeof Button>;

/**
 * Small client islands that open the shared Discord modal.
 * Lets Server Components render Discord CTAs without becoming client components.
 */
export function DiscordTrigger({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { openDiscordModal } = useDiscordModal();
  return (
    <button type="button" onClick={openDiscordModal} className={className}>
      {children}
    </button>
  );
}

export function DiscordButton({ children, ...props }: Omit<ButtonProps, "onClick">) {
  const { openDiscordModal } = useDiscordModal();
  return (
    <Button {...props} onClick={openDiscordModal}>
      {children}
    </Button>
  );
}
