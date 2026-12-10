const { app } = require("@azure/functions");
const { EmailClient } = require("@azure/communication-email");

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

            // Validate required fields
            if (!name || !email || !subject || !message) {
                return {
                    status: 400,
                    jsonBody: {
                        success: false,
                        message: "Please complete all required fields."
                    }
                };
            }

            const connectionString =
                process.env.ACS_CONNECTION_STRING;

            const senderAddress =
                process.env.ACS_FROM_EMAIL;

            const recipientAddress =
                process.env.CONTACT_TO_EMAIL;

            if (!connectionString || !senderAddress || !recipientAddress) {
                context.error("Missing Azure email configuration.");

                return {
                    status: 500,
                    jsonBody: {
                        success: false,
                        message: "Email service is not configured."
                    }
                };
            }

            const emailClient =
                new EmailClient(connectionString);

            const emailMessage = {
                senderAddress: senderAddress,

                content: {
                    subject: `Diban Family Website: ${subject}`,

                    plainText:
`New message from the Diban Family website

Name: ${name}
Email: ${email}
Phone: ${phone || "Not provided"}
Subject: ${subject}

Message:
${message}`
                },

                recipients: {
                    to: [
                        {
                            address: recipientAddress
                        }
                    ]
                },

                replyTo: [
                    {
                        address: email
                    }
                ]
            };

            const poller =
                await emailClient.beginSend(emailMessage);

            const result =
                await poller.pollUntilDone();

            context.log(
                "Azure email send status:",
                result.status
            );

            if (result.status !== "Succeeded") {
                context.error(
                    "Azure email send did not succeed:",
                    result
                );

                return {
                    status: 500,
                    jsonBody: {
                        success: false,
                        message: "Email could not be sent."
                    }
                };
            }

            return {
                status: 200,
                jsonBody: {
                    success: true,
                    message: "Message sent successfully."
                }
            };

        } catch (error) {

            context.error("Contact form error:", error);

            return {
                status: 500,
                jsonBody: {
                    success: false,
                    message: "Unable to send the message."
                }
            };
        }
    }
});
