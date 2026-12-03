"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Category, Product } from "@/types/product";

const AdminQuickEditorHost = dynamic(
  () =>
    import("@/components/admin/AdminQuickEditorHost").then(
      (mod) => mod.AdminQuickEditorHost
    ),
  { ssr: false }
);

interface AdminEditContextType {
  openCreateProduct: () => void;
  openEditProduct: (product: Product) => void;
}

const AdminEditContext = createContext<AdminEditContextType>({
  openCreateProduct: () => {},
  openEditProduct: () => {},
});

export function AdminEditProvider({ children }: { children: React.ReactNode }) {
  const { isAdmin } = useAuth();
  const router = useRouter();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);

  const loadCategories = useCallback(async () => {
    if (categoriesLoaded) return;
    try {
      const res = await fetch("/api/admin/categories", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { categories?: Category[] };
        if (Array.isArray(data.categories)) {
          setCategories(data.categories);
          setCategoriesLoaded(true);
        }
      }
    } catch {
      // ignore
    }
  }, [categoriesLoaded]);

  useEffect(() => {
    if (!isAdmin) {
      setEditorOpen(false);
      setEditingProduct(null);
    }
  }, [isAdmin]);

  const openCreateProduct = useCallback(() => {
    if (!isAdmin) return;
    loadCategories();
    setEditingProduct(null);
    setEditorOpen(true);
  }, [isAdmin, loadCategories]);

  const openEditProduct = useCallback(
    (product: Product) => {
      if (!isAdmin) return;
      loadCategories();
      setEditingProduct(product);
      setEditorOpen(true);
    },
    [isAdmin, loadCategories]
  );

  const handleSaved = useCallback(() => {
    setEditorOpen(false);
    setEditingProduct(null);
    router.refresh();
  }, [router]);

  return (
    <AdminEditContext.Provider value={{ openCreateProduct, openEditProduct }}>
      {children}
      {isAdmin && editorOpen && (
        <AdminQuickEditorHost
          product={editingProduct}
          categories={categories}
          onClose={() => setEditorOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </AdminEditContext.Provider>
  );
}

export function useAdminEdit() {
  return useContext(AdminEditContext);
}
