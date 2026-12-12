
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Countdown from "./Countdown";
import RSVPForm from "./RSVPForm";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function InvitationPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: invitation, error } = await supabase
    .from("invitations")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .single();

  if (error || !invitation) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#f7f3ed] px-5 py-12 text-[#38332e]">
      <div className="mx-auto max-w-xl rounded-3xl border border-[#d8c9b5] bg-white p-8 text-center shadow-lg">
        <p className="mb-6 text-sm uppercase tracking-[0.3em] text-[#a58b69]">
          MutluAn
        </p>

        <p className="mb-4 text-sm tracking-widest">
          DAVETLİSİNİZ
        </p>

        <h1 className="mb-6 text-3xl font-serif">
          {invitation.host_names}
        </h1>

        {invitation.message && (
          <p className="mb-8 leading-8">{invitation.message}</p>
        )}

        {invitation.event_date && (
  <>
    <p className="mb-3">
      {new Date(invitation.event_date).toLocaleString("tr-TR", {
        dateStyle: "long",
        timeStyle: "short",
      })}
    </p>

    <Countdown date={invitation.event_date} />
  </>
)}

        {invitation.venue_name && (
          <p className="mt-4 font-semibold">{invitation.venue_name}</p>
        )}

        {invitation.venue_address && (
          <p className="mt-2 text-sm">{invitation.venue_address}</p>
        )}

{invitation.venue_address && (
  <a
    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      invitation.venue_address
    )}`}
    target="_blank"
    rel="noopener noreferrer"
    className="mt-5 inline-flex items-center justify-center rounded-full border border-[#a58b69] px-7 py-3 text-sm font-semibold text-[#806747] transition hover:bg-[#f7f3ed]"
  >
    Google Haritalar'da Yol Tarifi Al
  </a>
)}

<a
  href={`https://wa.me/?text=${encodeURIComponent(
    `Sizi mutlu günümüze davet ediyoruz! Davetiyemizi incelemek için: http://localhost:3000/d/${slug}`
  )}`}
  target="_blank"
  rel="noopener noreferrer"
  className="mt-8 inline-flex items-center justify-center rounded-full bg-[#25D366] px-8 py-4 font-semibold text-white shadow-md transition hover:opacity-90"
>
  WhatsApp ile Davet Et
</a>
<RSVPForm invitationId={invitation.id} />
        <p className="mt-10 text-xs tracking-widest text-[#a58b69]">
          HER DAVETİN BİR MUTLUAN'I VAR
        </p>
      </div>
    </main>
  );
}
