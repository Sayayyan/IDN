"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CategoryFormDialog } from "./category-form-dialog";

interface CategoryManagerProps {
  isId: boolean;
}

/** Hosts the "Add category" button + the create dialog. Sits in the page header. */
export function CategoryManager({ isId }: CategoryManagerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)} size="sm">
        {isId ? "Tambah kategori" : "Add category"}
      </Button>
      <CategoryFormDialog
        open={open}
        isId={isId}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
