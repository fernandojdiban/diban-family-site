const { app } = require("@azure/functions");

app.http("contact", {
    methods: ["POST"],
    authLevel: "anonymous",

    handler: async (request, context) => {

        context.log("Contact form submission received.");

        try {
            const data = await request.json();

            const {
                name,
                email,
                phone,
                subject,
                message
            } = data;

            // Basic validation
            if (!name || !email || !subject || !message) {
                return {
                    status: 400,
                    jsonBody: {
                        success: false,
                        message: "Please complete all required fields."
                    }
                };
            }

            context.log("Contact form validated successfully.");

            return {
                status: 200,
                jsonBody: {
                    success: true,
                    message: "Contact form received successfully."
                }
            };

        } catch (error) {

            context.error("Contact form error:", error);

            return {
                status: 500,
                jsonBody: {
                    success: false,
                    message: "Unable to process the contact form."
                }
            };
        }
    }
});
