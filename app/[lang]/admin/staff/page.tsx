import React from "react";
import { getDictionary, normalizeLocale, pickLocalized } from "@/lib/i18n";
import { getAllBookings, getAllUsers } from "@/lib/db/repositories";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export default async function AdminStaffPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const [users, bookings] = await Promise.all([getAllUsers(), getAllBookings()]);
  const team = users.filter((u) => u.role === "staff" || u.role === "admin");

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow text-umber">{dict.adminPortal.title}</p>
        <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.adminPortal.nav.staff}</h1>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {team.map((member) => {
          const assigned = bookings.filter((b) => b.assignedStaffId === member.id).length;
          return (
            <Card key={member.id} surface="linen" className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Badge tone={member.role === "admin" ? "dark" : "navy"}>{member.role}</Badge>
                <span className="text-xs text-umber">{assigned} assigned sessions</span>
              </div>
              <h2 className="font-serif text-2xl font-medium text-charcoal">{member.name}</h2>
              {member.staffTitle ? (
                <p className="text-xs font-medium text-umber">
                  {pickLocalized(member.staffTitle, lang)}
                </p>
              ) : null}
              <p className="text-xs text-umber">
                {member.email} · {member.phone}
              </p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

