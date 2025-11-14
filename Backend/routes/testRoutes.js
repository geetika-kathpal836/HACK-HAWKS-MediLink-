import express from "express";

const router = express.Router();

// POST /api/test/send-emailjs
// Uses EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_USER_ID from .env
router.post("/send-emailjs", async (req, res) => {
  try {
    const { to = "doctor-test@example.com", template_vars = {} } = req.body || {};

    const service_id = process.env.EMAILJS_SERVICE_ID;
    const template_id = process.env.EMAILJS_TEMPLATE_ID;
    const user_id = process.env.EMAILJS_USER_ID;

    if (!service_id || !template_id || !user_id) {
      return res.status(400).json({ ok: false, error: "Missing EMAILJS_SERVICE_ID/TEMPLATE_ID/USER_ID in .env" });
    }

    const payload = {
      service_id,
      template_id,
      user_id,
      template_params: {
        ...template_vars,
        to_email: to,
      },
    };

    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const text = await response.text();
    if (!response.ok) {
      return res.status(response.status).json({ ok: false, status: response.status, body: text });
    }

    return res.json({ ok: true, status: response.status, body: text });
  } catch (err) {
    console.error("EmailJS test error:", err && err.message ? err.message : err);
    return res.status(500).json({ ok: false, error: err.message || String(err) });
  }
});

export default router;
