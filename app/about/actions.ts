"use server";

import { Resend } from "resend";

export type ContactFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  sentName?: string;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function sendContactMessage(
  _prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const msg = String(formData.get("msg") ?? "").trim();

  if (!name || !email || !msg) {
    return { status: "error", message: "Completa todos los campos antes de enviar." };
  }

  if (!EMAIL_REGEX.test(email)) {
    return { status: "error", message: "El correo electrónico no tiene un formato válido." };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL as string,
      to: process.env.CONTACT_TO_EMAIL as string,
      subject: "Nuevo mensaje de contacto — Arcade Vault",
      text: `Nombre: ${name}\nCorreo: ${email}\n\nMensaje:\n${msg}`,
    });

    if (error) {
      return { status: "error", message: "No se pudo enviar el mensaje. Intenta de nuevo." };
    }
  } catch {
    return { status: "error", message: "No se pudo enviar el mensaje. Intenta de nuevo." };
  }

  return { status: "success", sentName: name };
}
