
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function DavetiyeOlustur() {
  const [event, setEvent] = useState({
    type: "Düğün",
    bride: "",
    groom: "",
    date: "",
    time: "19:30",
    venue: "",
    address: "",
    message: "Bu özel günümüzde sizleri de aramızda görmekten mutluluk duyarız.",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedUrl, setSavedUrl] = useState("");

  const update = (field: string, value: string) => {
    setEvent((old) => ({ ...old, [field]: value }));
  };

  const formattedDate = event.date
    ? new Date(event.date + "T12:00:00").toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        weekday: "long",
      })
    : "Tarih henüz seçilmedi";

  async function saveInvitation() {
    setError("");
    setSavedUrl("");

    if (!event.bride.trim() || !event.groom.trim() || !event.date || !event.venue.trim()) {
      setError("Lütfen gelin, damat, tarih ve mekân bilgilerini doldurun.");
      return;
    }

    setSaving(true);

    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (userError || !user) {
        setError("Oturum bulunamadı. Lütfen giriş yapıp tekrar deneyin.");
        return;
      }

      const typeMap: Record<string, string> = {
        "Düğün": "dugun",
        "Nişan": "nisan",
        "Kına": "kina",
        "Sünnet": "sunnet",
        "Doğum Günü": "dogum_gunu",
      };

      const slug =
        "mutlu-" +
        crypto.randomUUID().replace(/-/g, "").slice(0, 12);

      const eventDate = new Date(
        `${event.date}T${event.time || "19:30"}:00`
      ).toISOString();

      const { error: insertError } = await supabase
        .from("invitations")
        .insert({
          owner_id: user.id,
          slug,
          event_type: typeMap[event.type],
          template_key: "zarif-dokunus",
          host_names: `${event.bride} & ${event.groom}`,
          event_date: eventDate,
          venue_name: event.venue,
          venue_address: event.address,
          message: event.message,
          published: false,
        });

      if (insertError) throw insertError;

      const url = `${window.location.origin}/d/${slug}`;
      setSavedUrl(url);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Kayıt sırasında bir hata oluştu."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main style={{ minHeight: "100vh", background: "#f6f2eb", color: "#37342f", padding: "35px 18px", fontFamily: "Arial, sans-serif" }}>
      <div style={{ maxWidth: 1100, margin: "auto" }}>
        <a href="/" style={{ color: "#665b4c", textDecoration: "none" }}>← MutluAn ana sayfa</a>

        <header style={{ textAlign: "center", margin: "35px 0" }}>
          <div style={{ letterSpacing: 4, fontSize: 12, color: "#9b8060" }}>MUTLUAN DAVETİYE STÜDYOSU</div>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 38, fontWeight: 400, margin: "12px 0" }}>Hayalinizdeki davetiyeyi hazırlayın.</h1>
          <p style={{ color: "#81796e" }}>Bilgilerinizi girin, davetiyenizi anında önizleyin.</p>
        </header>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 25, alignItems: "start" }}>
          <section style={{ background: "#fff", padding: 25, borderRadius: 18, boxShadow: "0 8px 35px #4030200d" }}>
            <h2 style={{ fontFamily: "Georgia, serif", fontSize: 25, fontWeight: 400 }}>Davet bilgileri</h2>

            <label style={label}>Etkinlik türü</label>
            <select style={input} value={event.type} onChange={(e) => update("type", e.target.value)}>
              <option>Düğün</option>
              <option>Nişan</option>
              <option>Kına</option>
              <option>Sünnet</option>
              <option>Doğum Günü</option>
            </select>

            <label style={label}>Gelin adı</label>
            <input style={input} placeholder="Örn. Elif" value={event.bride} onChange={(e) => update("bride", e.target.value)} />

            <label style={label}>Damat adı</label>
            <input style={input} placeholder="Örn. Mert" value={event.groom} onChange={(e) => update("groom", e.target.value)} />

            <label style={label}>Tarih</label>
            <input style={input} type="date" value={event.date} onChange={(e) => update("date", e.target.value)} />

            <label style={label}>Saat</label>
            <input style={input} type="time" value={event.time} onChange={(e) => update("time", e.target.value)} />

            <label style={label}>Mekân adı</label>
            <input style={input} placeholder="Örn. Güneş Düğün Salonu" value={event.venue} onChange={(e) => update("venue", e.target.value)} />

            <label style={label}>Açık adres</label>
            <textarea style={{ ...input, minHeight: 75, resize: "vertical" }} placeholder="Etkinliğin adresini yazın" value={event.address} onChange={(e) => update("address", e.target.value)} />

            <label style={label}>Davet mesajı</label>
            <textarea style={{ ...input, minHeight: 100, resize: "vertical" }} value={event.message} onChange={(e) => update("message", e.target.value)} />

            <button
              onClick={saveInvitation}
              disabled={saving}
              style={{
                width: "100%",
                padding: 15,
                marginTop: 22,
                border: 0,
                borderRadius: 10,
                background: saving ? "#aaa" : "#514638",
                color: "white",
                fontSize: 15,
                cursor: saving ? "wait" : "pointer",
              }}
            >
              {saving ? "Kaydediliyor..." : "Davetiye Kaydet"}
            </button>

            {error && (
              <p style={{ color: "#b42318", fontSize: 13, lineHeight: 1.6 }}>{error}</p>
            )}

            {savedUrl && (
              <div style={{ marginTop: 18, padding: 15, background: "#edf6ee", borderRadius: 10 }}>
                <strong>Davetiye kaydedildi!</strong>
                <p style={{ fontSize: 13, overflowWrap: "anywhere" }}>{savedUrl}</p>
                <button
                  onClick={() => navigator.clipboard.writeText(savedUrl)}
                  style={{ padding: 10, border: 0, borderRadius: 7, background: "#315b3b", color: "white", cursor: "pointer" }}
                >
                  Bağlantıyı kopyala
                </button>
                <p style={{ fontSize: 12, color: "#526454" }}>
                  Bu bağlantının davetiye sayfası henüz hazırlanmadı. Bir sonraki aşamada oluşturacağız.
                </p>
              </div>
            )}
          </section>

          <section>
            <h2 style={{ fontFamily: "Georgia, serif", fontWeight: 400, fontSize: 25 }}>Canlı davetiye önizlemesi</h2>
            <div style={{ background: "#e9dfd0", padding: 22, borderRadius: 18 }}>
              <div style={{ background: "#fffdf8", minHeight: 510, padding: "45px 25px", textAlign: "center", border: "1px solid #d8c8ad", outline: "5px solid #fffdf8", outlineOffset: -12, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <div style={{ color: "#a78a65", letterSpacing: 4, fontSize: 11 }}>{event.type.toLocaleUpperCase("tr-TR") + " DAVETİYESİ"}</div>
                <div style={{ fontSize: 35, color: "#b49b76", margin: "25px 0" }}>✳</div>
                <div style={{ fontFamily: "Georgia, serif", fontSize: 34, color: "#54483b", lineHeight: 1.4 }}>
                  {event.bride || "Gelin"} <span style={{ color: "#b49b76" }}>&</span> {event.groom || "Damat"}
                </div>
                <div style={{ width: 90, height: 1, background: "#c9b18e", margin: "25px 0" }} />
                <p style={{ color: "#756b5e", lineHeight: 1.8, maxWidth: 290 }}>{event.message}</p>
                <div style={{ marginTop: 30, color: "#8c7454", fontSize: 14 }}>{formattedDate}</div>
                <div style={{ marginTop: 10, color: "#8c7454" }}>{event.time || "Saat seçilmedi"}</div>
                <div style={{ marginTop: 30, fontFamily: "Georgia, serif", fontSize: 19, color: "#55483b" }}>{event.venue || "Mekân adı"}</div>
                <p style={{ color: "#897f72", fontSize: 13, maxWidth: 280 }}>{event.address || "Etkinlik adresi"}</p>
                <div style={{ marginTop: 35, fontSize: 11, letterSpacing: 3, color: "#a78a65" }}>SEVGİYLE BEKLERİZ</div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

const label = {
  display: "block",
  fontSize: 13,
  color: "#62594e",
  marginTop: 17,
  marginBottom: 7,
};

const input = {
  display: "block",
  width: "100%",
  boxSizing: "border-box" as const,
  padding: "12px 13px",
  border: "1px solid #e5ded3",
  borderRadius: 9,
  background: "#fffdf9",
  color: "#37342f",
  fontSize: 14,
  outlineColor: "#b49b76",
};
