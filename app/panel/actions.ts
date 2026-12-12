
"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function setInvitationPublished(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Oturum açmanız gerekiyor.");

  const id = String(formData.get("id") || "");
  const published = String(formData.get("published")) === "true";

  if (!id) throw new Error("Davetiye bilgisi bulunamadı.");

  const { error } = await supabase
    .from("invitations")
    .update({ published })
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/panel");
}
