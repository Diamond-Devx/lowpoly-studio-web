"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

export interface DiscordInquiryProduct {
  name: string;
  slug: string;
  price?: number;
  urlPath?: string;
}

interface DiscordModalContextType {
  isOpen: boolean;
  inquiryProduct: DiscordInquiryProduct | null;
  openDiscordModal: (productOrEvent?: DiscordInquiryProduct | React.SyntheticEvent) => void;
  closeDiscordModal: () => void;
}

const DiscordModalContext = createContext<DiscordModalContextType | undefined>(undefined);

function isInquiryProduct(
  value: DiscordInquiryProduct | React.SyntheticEvent | undefined
): value is DiscordInquiryProduct {
  return Boolean(value && typeof value === "object" && "slug" in value && "name" in value);
}

export function DiscordModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [inquiryProduct, setInquiryProduct] = useState<DiscordInquiryProduct | null>(null);

  const openDiscordModal = useCallback(
    (productOrEvent?: DiscordInquiryProduct | React.SyntheticEvent) => {
      if (isInquiryProduct(productOrEvent)) {
        setInquiryProduct(productOrEvent);
      } else {
        setInquiryProduct(null);
      }
      setIsOpen(true);
    },
    []
  );

  const closeDiscordModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <DiscordModalContext.Provider
      value={{ isOpen, inquiryProduct, openDiscordModal, closeDiscordModal }}
    >
      {children}
    </DiscordModalContext.Provider>
  );
}

export function useDiscordModal() {
  const context = useContext(DiscordModalContext);
  if (!context) {
    throw new Error("useDiscordModal must be used within a DiscordModalProvider");
  }
  return context;
}
