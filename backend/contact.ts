import { Resend } from "resend";
import type { Request, Response } from "express";

// HTML-ka email-ka ayaan escape-gareynaa si qoraalka form-ku uusan u noqon markup.
const htmlEntities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
};
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => htmlEntities[character] ?? character);

export const sendContactEmail = async (req: Request, res: Response) => {
    try {
        const { name, email, subject, message } = req.body;

        // Validate input
        if (
            typeof name !== "string" || !name.trim() ||
            typeof email !== "string" || !email.trim() ||
            typeof subject !== "string" || !subject.trim() ||
            typeof message !== "string" || !message.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields: name, email, subject, message",
            });
        }

        // Resend waxaa la abuuraa request-ka dhexdiisa si dotenv uu marka hore u load-gareeyo key-ga.
        const apiKey = process.env.RESEND_API_KEY;
        if (!apiKey) {
            return res.status(500).json({ success: false, message: "Email service is not configured" });
        }
        const resend = new Resend(apiKey);

        const safeName = escapeHtml(name.trim());
        const safeEmail = escapeHtml(email.trim());
        const safeSubject = escapeHtml(subject.trim());
        const safeMessage = escapeHtml(message.trim()).replace(/\r?\n/g, "<br />");

        // Send email with Resend
        const { data, error } = await resend.emails.send({
            from: "onboarding@resend.dev",
            to: "omarcabdi0008@gmail.com",
            replyTo: email.trim(),
            subject: `Contact Form: ${subject.trim()}`,
            html: `
                <h2>New Contact Form Submission</h2>

                <p><strong>Name:</strong> ${safeName}</p>

                <p><strong>Email:</strong> ${safeEmail}</p>

                <p><strong>Subject:</strong> ${safeSubject}</p>

                <p><strong>Message:</strong></p>
                <p>${safeMessage}</p>
            `,
        });

        if (error) {
            console.error("Resend Error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to send email",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Email sent successfully",
            data,
        });

    } catch (error) {
        console.error("Error sending contact email:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to send email",
        });
    }
};
