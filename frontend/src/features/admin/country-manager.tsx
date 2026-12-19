"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CountryFormDialog } from "./country-form-dialog";

interface CountryManagerProps {
  isId: boolean;
}

/** Hosts the "Add country" button + the create dialog. Sits in the page header. */
export function CountryManager({ isId }: CountryManagerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)} size="sm">
        {isId ? "Tambah negara" : "Add country"}
      </Button>
      <CountryFormDialog
        open={open}
        isId={isId}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
