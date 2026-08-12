import { FileText } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CvEditor } from "@/components/cv/cv-editor";
import type { CvVersion } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function CvPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: versions } = await supabase
    .from("cv_versions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-slate-100">
          <FileText className="h-6 w-6 text-primary-soft" /> CV
        </h1>
        <p className="text-sm text-slate-400">Track versions and make sure your CV is interview-ready.</p>
      </div>
      <CvEditor versions={(versions ?? []) as CvVersion[]} />
    </div>
  );
}
