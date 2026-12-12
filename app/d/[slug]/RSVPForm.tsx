
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  invitationId: string;
};

export default function RSVPForm({ invitationId }: Props) {
  const [name, setName] = useState("");
  const [attendance, setAttendance] = useState("katiliyorum");
  const [count, setCount] = useState("1");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  async function submitResponse(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setStatus("");

    const supabase = createClient();

    const { error } = await supabase
      .from("invitation_responses")
      .insert({
        invitation_id: invitationId,
        guest_name: name.trim(),
        attendance,
        guest_count: Number(count),
        message: message.trim() || null,
      });

    setSaving(false);

    if (error) {
      setStatus("Yanıt gönderilemedi. Lütfen tekrar deneyin.");
      return;
    }

    setStatus("Katılım yanıtınız başarıyla gönderildi. Teşekkür ederiz!");
    setName("");
    setMessage("");
    setCount("1");
  }

  return (
    <section className="mt-10 rounded-2xl border border-[#d8c9b5] bg-[#faf8f4] p-6 text-left">
      <h2 className="mb-2 text-center font-serif text-2xl">
        Katılımınızı Bildirin
      </h2>

      <p className="mb-6 text-center text-sm text-[#8b7a66]">
        Bu mutlu günümüzde bizimle olacak mısınız?
      </p>

      <form onSubmit={submitResponse} className="space-y-4">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Adınız ve soyadınız"
          className="w-full rounded-xl border border-[#d8c9b5] bg-white p-3"
        />

        <select
          value={attendance}
          onChange={(e) => setAttendance(e.target.value)}
          className="w-full rounded-xl border border-[#d8c9b5] bg-white p-3"
        >
          <option value="katiliyorum">Katılıyorum</option>
          <option value="katilamiyorum">Katılamıyorum</option>
        </select>

        <label className="block text-sm">
          Kaç kişi geleceksiniz?
          <select
            value={count}
            onChange={(e) => setCount(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[#d8c9b5] bg-white p-3"
          >
            {Array.from({ length: 20 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1} kişi
              </option>
            ))}
          </select>
        </label>

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="İsterseniz bir mesaj bırakın..."
          className="w-full rounded-xl border border-[#d8c9b5] bg-white p-3"
          rows={3}
        />

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-full bg-[#a58b69] px-6 py-3 font-semibold text-white disabled:opacity-50"
        >
          {saving ? "Gönderiliyor..." : "Katılım Yanıtını Gönder"}
        </button>

        {status && (
          <p className="text-center text-sm" aria-live="polite">
            {status}
          </p>
        )}
      </form>
    </section>
  );
}
