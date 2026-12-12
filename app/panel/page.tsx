
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "./signout-button";
import { setInvitationPublished } from "./actions";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/giris");

  const { data: invitations, error } = await supabase
    .from("invitations")
    .select(`
      id,
      slug,
      published,
      host_names,
      event_date,
      venue_name,
      invitation_responses (
        id,
        guest_name,
        attendance,
        guest_count,
        message,
        created_at
      )
    `)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Panel verileri alınamadı:", error.message);
  }

  const name =
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "MutluAn üyesi";

  const allResponses =
    invitations?.flatMap((invitation) =>
      invitation.invitation_responses || []
    ) || [];

  const attending = allResponses.filter(
    (response) => response.attendance === "katiliyorum"
  );

  const notAttending = allResponses.filter(
    (response) => response.attendance === "katilamiyorum"
  );

  const totalGuests = attending.reduce(
    (total, response) => total + response.guest_count,
    0
  );

  return (
    <main className="dashboard-shell min-h-screen bg-[#f7f3ed]">
      <header className="nav wrap">
        <Link className="brand" href="/">
          MutluAn<span>✦</span>
        </Link>

        <div className="dashboard-user flex items-center gap-4">
          <span>{user.email}</span>
          <SignOutButton />
        </div>
      </header>

      <section className="dashboard-content wrap py-10">
        <span className="eyebrow">KİŞİSEL ALANINIZ</span>

        <h1 className="mt-3 text-3xl font-serif">
          Merhaba, {name}.
        </h1>

        <p className="lead mt-2">
          Mutlu anlarınızı ve davetli yanıtlarınızı buradan yönetin.
        </p>

        <div className="my-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e1d5c5] bg-white p-5">
            <p className="text-sm text-[#8b7a66]">Davetiyelerim</p>
            <p className="mt-2 text-3xl font-serif">
              {invitations?.length || 0}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e1d5c5] bg-white p-5">
            <p className="text-sm text-[#8b7a66]">Katılan davetli</p>
            <p className="mt-2 text-3xl font-serif">
              {attending.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e1d5c5] bg-white p-5">
            <p className="text-sm text-[#8b7a66]">Gelecek kişi sayısı</p>
            <p className="mt-2 text-3xl font-serif">
              {totalGuests}
            </p>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-3">
          <Link
            href="/davetiye-olustur"
            className="rounded-full bg-[#a58b69] px-6 py-3 text-white"
          >
            + Yeni Davetiye Oluştur
          </Link>
        </div>

        <h2 className="mb-5 text-2xl font-serif">
          Davetiyelerim ve Katılımcılar
        </h2>

        {error && (
          <p className="mb-4 rounded-xl bg-red-50 p-4 text-red-700">
            Davetiye bilgileri yüklenemedi. Lütfen sayfayı yenileyin.
          </p>
        )}

        {!invitations?.length && !error && (
          <div className="rounded-2xl border border-[#e1d5c5] bg-white p-8 text-center">
            <p>Henüz davetiyeniz bulunmuyor.</p>
            <Link
              href="/davetiye-olustur"
              className="mt-4 inline-block text-[#a58b69] underline"
            >
              İlk davetiyenizi oluşturun
            </Link>
          </div>
        )}

        <div className="space-y-6">
          {invitations?.map((invitation) => {
            const responses = invitation.invitation_responses || [];

            const yes = responses.filter(
              (r) => r.attendance === "katiliyorum"
            );

            const no = responses.filter(
              (r) => r.attendance === "katilamiyorum"
            );

            const people = yes.reduce(
              (sum, r) => sum + r.guest_count,
              0
            );

            return (
              <article
                key={invitation.id}
                className="rounded-2xl border border-[#e1d5c5] bg-white p-6 shadow-sm"
              >
                <h3 className="text-xl font-serif">
                  {invitation.host_names || "İsimsiz Davetiye"}
                </h3>

                <p className="mt-1 text-sm text-[#8b7a66]">
                  {invitation.venue_name || "Mekân belirtilmemiş"}
                </p>

                {invitation.event_date && (
                  <p className="mt-1 text-sm">
                    {new Date(invitation.event_date).toLocaleString(
                      "tr-TR",
                      {
                        dateStyle: "long",
                        timeStyle: "short",
                      }
                    )}
                  </p>
                )}

                <a
                  href={`/d/${invitation.slug}`}
                  target="_blank"
                  className="mt-3 inline-block text-sm text-[#a58b69] underline"
                >
                  Davetiyeyi görüntüle
<div className="mt-4">
  <form action={setInvitationPublished}>
    <input type="hidden" name="id" value={invitation.id} />
    <input
      type="hidden"
      name="published"
      value={invitation.published ? "false" : "true"}
    />
    <button
      type="submit"
      className="rounded-full bg-[#a58b69] px-5 py-2 text-sm text-white"
    >
      {invitation.published ? "Yayından Kaldır" : "Davetiye Yayınla"}
    </button>
  </form>
  <p className="mt-2 text-xs text-[#8b7a66]">
    {invitation.published ? "Davetiye yayında." : "Davetiye henüz yayında değil."}
  </p>
</div>
                </a>

                <div className="my-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-[#f7f3ed] p-3">
                    <p className="text-xs text-[#8b7a66]">
                      Katılıyorum
                    </p>
                    <strong>{yes.length} kişi/kayıt</strong>
                  </div>

                  <div className="rounded-xl bg-[#f7f3ed] p-3">
                    <p className="text-xs text-[#8b7a66]">
                      Katılamıyorum
                    </p>
                    <strong>{no.length} kişi/kayıt</strong>
                  </div>

                  <div className="rounded-xl bg-[#f7f3ed] p-3">
                    <p className="text-xs text-[#8b7a66]">
                      Gelecek toplam kişi
                    </p>
                    <strong>{people} kişi</strong>
                  </div>
                </div>

                <h4 className="mb-3 font-semibold">
                  Davetli Yanıtları
                </h4>

                {!responses.length && (
                  <p className="text-sm text-[#8b7a66]">
                    Henüz katılım yanıtı gelmemiş.
                  </p>
                )}

                <div className="space-y-3">
                  {responses.map((response) => (
                    <div
                      key={response.id}
                      className="rounded-xl border border-[#eee5d9] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong>{response.guest_name}</strong>

                        <span
                          className={
                            response.attendance === "katiliyorum"
                              ? "text-sm text-green-700"
                              : "text-sm text-red-600"
                          }
                        >
                          {response.attendance === "katiliyorum"
                            ? "Katılıyor"
                            : "Katılamıyor"}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-[#8b7a66]">
                        {response.guest_count} kişi
                      </p>

                      {response.message && (
                        <p className="mt-2 text-sm">
                          “{response.message}”
                        </p>
                      )}

                      <p className="mt-2 text-xs text-[#a58b69]">
                        {new Date(response.created_at).toLocaleString(
                          "tr-TR"
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
