import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface BookingData {
  name: string;
  phone_number: string;
  message: string;
  service_id?: string;
  service_name?: string;
  service_price?: number;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const data: BookingData = await req.json();

    const emailBody = `
New Appointment Booking Request

Client Name: ${data.name}
Phone Number: ${data.phone_number}
${data.service_name ? `Service: ${data.service_name} - $${data.service_price}` : "Service: Not specified"}

Message from Client:
${data.message}

---
Please log in to the admin dashboard to review and respond to this booking request.
    `.trim();

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`,
      },
      body: JSON.stringify({
        from: "booking@mindcare.com",
        to: "smaity80703@gmail.com",
        subject: `New Appointment Booking - ${data.name}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">New Appointment Booking Request</h2>
            <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Client Name:</strong> ${data.name}</p>
              <p><strong>Phone Number:</strong> ${data.phone_number}</p>
              ${data.service_name ? `<p><strong>Service:</strong> ${data.service_name} - $${data.service_price}</p>` : ""}
              <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
              <p><strong>Message from Client:</strong></p>
              <p style="white-space: pre-wrap;">${data.message}</p>
            </div>
            <p style="color: #666; font-size: 14px;">Please log in to the admin dashboard to review and respond to this booking request.</p>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("Email send error:", error);
      throw new Error(`Failed to send email: ${response.status}`);
    }

    return new Response(
      JSON.stringify({ success: true, message: "Email sent successfully" }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
