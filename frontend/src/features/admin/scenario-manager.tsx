"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScenarioFormDialog } from "./scenario-form-dialog";
import type { AdminJourney } from "@/types";

interface ScenarioManagerProps {
  journeys: AdminJourney[];
  isId: boolean;
}

/** Hosts the "Add Culture Mission" button + the create dialog. Sits in the page header. */
export function ScenarioManager({ journeys, isId }: ScenarioManagerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)} size="sm">
        {isId ? "Tambah Misi Budaya" : "Add Culture Mission"}
      </Button>
      <ScenarioFormDialog
        open={open}
        journeys={journeys}
        isId={isId}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
