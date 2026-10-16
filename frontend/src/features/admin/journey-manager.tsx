"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { JourneyFormDialog } from "./journey-form-dialog";
import type { Country } from "@/types";

interface JourneyManagerProps {
  countries: Country[];
  isId: boolean;
}

/** Hosts the "Add journey" button + the create dialog. Sits in the page header. */
export function JourneyManager({ countries, isId }: JourneyManagerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)} size="sm">
        {isId ? "Tambah perjalanan" : "Add journey"}
      </Button>
      <JourneyFormDialog
        open={open}
        countries={countries}
        isId={isId}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
