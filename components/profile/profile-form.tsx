"use client";

import { useState, useTransition } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toaster";
import { updateProfile } from "@/lib/actions";
import type { Profile } from "@/lib/types";

export function ProfileForm({ profile }: { profile: Profile }) {
  const [name, setName] = useState(profile.name ?? "");
  const [targetRole, setTargetRole] = useState(profile.target_role ?? "AI Engineer");
  const [militaryEnd, setMilitaryEnd] = useState(profile.military_end_date ?? "");
  const [pending, startTransition] = useTransition();
  const { toast } = useToast();

  function save() {
    startTransition(async () => {
      await updateProfile({
        name,
        target_role: targetRole,
        military_end_date: militaryEnd || null,
      });
      toast({ kind: "success", title: "Profile updated" });
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label>Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Target role</Label>
          <Input value={targetRole} onChange={(e) => setTargetRole(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Military service end date</Label>
          <Input type="date" value={militaryEnd} onChange={(e) => setMilitaryEnd(e.target.value)} />
        </div>
      </div>
      <Button onClick={save} disabled={pending} className="self-start">
        <Save className="h-4 w-4" /> Save profile
      </Button>
    </div>
  );
}
