"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LessonFormDialog } from "./lesson-form-dialog";
import type { AdminJourney } from "@/types";

interface LessonManagerProps {
  journeys: AdminJourney[];
  isId: boolean;
}

/** Hosts the "Add lesson" button + the create dialog. Sits in the page header. */
export function LessonManager({ journeys, isId }: LessonManagerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)} size="sm">
        {isId ? "Tambah pelajaran" : "Add lesson"}
      </Button>
      <LessonFormDialog
        open={open}
        journeys={journeys}
        isId={isId}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
