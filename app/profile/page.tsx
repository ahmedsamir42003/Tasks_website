import { User, Flame, Trophy } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileForm } from "@/components/profile/profile-form";
import { AchievementBadge } from "@/components/profile/achievement-badge";
import { XpBar } from "@/components/dashboard/xp-bar";
import { StatCard } from "@/components/dashboard/stat-card";
import type { Achievement, Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: profile }, { data: achievements }, { data: unlocked }] = await Promise.all([
    supabase.from("profiles").select("*").eq("user_id", user.id).single(),
    supabase.from("achievements").select("*"),
    supabase.from("user_achievements").select("achievement_id").eq("user_id", user.id),
  ]);

  const unlockedIds = new Set((unlocked ?? []).map((u: any) => u.achievement_id));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-slate-100">
          <User className="h-6 w-6 text-primary-soft" /> Profile
        </h1>
        <p className="text-sm text-slate-400">{user.email}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Level &amp; XP</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <XpBar xp={profile?.xp ?? 0} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <StatCard icon={Flame} label="Current streak" value={`${profile?.current_streak ?? 0} days`} accent="warning" />
            <StatCard icon={Flame} label="Longest streak" value={`${profile?.longest_streak ?? 0} days`} accent="mlops" />
            <StatCard icon={Trophy} label="Achievements" value={`${unlockedIds.size}/${(achievements ?? []).length}`} accent="ai" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Mission details</CardTitle>
        </CardHeader>
        <CardContent>{profile && <ProfileForm profile={profile as Profile} />}</CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>🏆 Achievements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {((achievements ?? []) as Achievement[]).map((a) => (
              <AchievementBadge key={a.id} achievement={a} unlocked={unlockedIds.has(a.id)} />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
