const twilio = require("twilio");

// Find your Account SID and Auth Token at twilio.com/console
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const client = twilio(accountSid, authToken);

// Customer and psychologist numbers
const customerNumber = "+918010939887";
const psychologistNumber = "+918010939887";

// Send welcome message with options to customer
async function sendWelcomeMessage() {
  const welcomeText = `Welcome to panha, thank you for trusting us.
To successfully book your slot, help us fill few details.

Please select an option by replying with the number:
1. Loneliness
2. Family disputes
3. Relationship
4. Academic stress

Reply with 1, 2, 3, or 4 to book your session.`;

  try {
    const message = await client.messages.create({
      body: welcomeText,
      from: "whatsapp:+14155238886",
      to: `whatsapp:${customerNumber}`
    });

    console.log(`Welcome message sent to customer: ${customerNumber}`);
    console.log(`Message SID: ${message.sid}`);
  } catch (error) {
    console.error("Error sending welcome message:", error.message);
  }
}

// Send meeting link to customer and notify psychologist
async function processBooking(choice) {
  const options = {
    '1': 'Loneliness',
    '2': 'Family disputes',
    '3': 'Relationship',
    '4': 'Academic stress'
  };

  const selectedIssue = options[choice];
  if (!selectedIssue) {
    // Send error message for invalid choice
    try {
      await client.messages.create({
        body: "Invalid choice. Please reply with 1, 2, 3, or 4 to select your session type.",
        from: "whatsapp:+14155238886",
        to: `whatsapp:${customerNumber}`
      });
    } catch (error) {
      console.error("Error sending error message:", error.message);
    }
    return;
  }

  const meetLink = "https://meet.google.com/xnq-fjog-wmi";

  try {
    // Send meeting link to customer
    const customerMessage = await client.messages.create({
      body: `Thank you for booking a session for "${selectedIssue}".

Your meeting link: ${meetLink}

Our psychologist will join you shortly. Please be ready at your scheduled time.`,
      from: "whatsapp:+14155238886",
      to: `whatsapp:${customerNumber}`
    });

    // Notify psychologist
    const psychologistMessage = await client.messages.create({
      body: `New booking received!

Issue: ${selectedIssue}
Customer: ${customerNumber}
Meeting link: ${meetLink}

Please join the meeting to assist your client.`,
      from: "whatsapp:+14155238886",
      to: `whatsapp:${psychologistNumber}`
    });

    console.log(`\nBooking processed successfully!`);
    console.log(`Selected issue: ${selectedIssue}`);
    console.log(`Customer notified: ${customerMessage.sid}`);
    console.log(`Psychologist notified: ${psychologistMessage.sid}`);
    console.log(`Meeting link: ${meetLink}`);

  } catch (error) {
    console.error("Error processing booking:", error.message);
  }
}

// Simulate receiving a message from customer (for testing)
async function simulateCustomerResponse(choice) {
  console.log(`\nSimulating customer response: ${choice}`);
  await processBooking(choice);
}

// Main function to start the process
async function startBookingProcess() {
  console.log("Starting WhatsApp booking process...\n");
  
  // Send welcome message to customer
  await sendWelcomeMessage();
  
  // For testing - simulate customer choosing option 1 after 2 seconds
  setTimeout(() => {
    console.log("\n--- Simulating customer response ---");
    simulateCustomerResponse('1'); // Customer chooses "Loneliness"
  }, 2000);
}

// Start the application
startBookingProcess();

// Export functions for webhook integration (when you set up actual WhatsApp webhook)
module.exports = {
  processBooking,
  sendWelcomeMessage
};
