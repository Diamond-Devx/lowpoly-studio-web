"use client";

import { AdminToastProvider } from "@/components/admin/AdminToast";
import { ProductEditorModal } from "@/components/admin/ProductEditorModal";
import { Category, Product } from "@/types/product";

interface AdminQuickEditorHostProps {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}

/**
 * Dynamically loaded storefront wrapper so normal visitors download 0 KB of Admin CMS code.
 */
export function AdminQuickEditorHost({
  product,
  categories,
  onClose,
  onSaved,
}: AdminQuickEditorHostProps) {
  return (
    <AdminToastProvider>
      <ProductEditorModal
        product={product}
        categories={categories}
        onClose={onClose}
        onSaved={onSaved}
      />
    </AdminToastProvider>
  );
}
