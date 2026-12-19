"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { QuizFormDialog } from "./quiz-form-dialog";
import type { AdminJourney } from "@/types";

interface QuizManagerProps {
  journeys: AdminJourney[];
  isId: boolean;
}

/** Hosts the "Add quiz" button + the create dialog. Sits in the page header. */
export function QuizManager({ journeys, isId }: QuizManagerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)} size="sm">
        {isId ? "Tambah kuis" : "Add quiz"}
      </Button>
      <QuizFormDialog
        open={open}
        journeys={journeys}
        isId={isId}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
