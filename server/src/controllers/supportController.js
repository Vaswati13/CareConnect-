import Counter from "../models/Counter.js";
import SupportRequest from "../models/SupportRequest.js";

export const createSupportRequest = async (req, res) => {
  try {
    const { category, subject, message } = req.body;

    if (!subject || !subject.trim() || !message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Subject and message are required."
      });
    }

    const counter = await Counter.findOneAndUpdate(
      { _id: "support-ticket" },
      { $inc: { sequence: 1 } },
      { new: true, upsert: true }
    );

    const ticketId = `CC-SUP-${new Date().getFullYear()}-${String(
      counter.sequence
    ).padStart(5, "0")}`;

    const ticket = await SupportRequest.create({
      ticketId,
      patient: req.patientId,
      category: category || "General",
      subject: subject.trim(),
      message: message.trim()
    });

    res.status(201).json({
      success: true,
      message: `Support request ${ticketId} submitted successfully.`,
      ticket
    });
  } catch (error) {
    console.error("Support Request Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to submit support request."
    });
  }
};

export const getMySupportRequests = async (req, res) => {
  try {
    const tickets = await SupportRequest.find({
      patient: req.patientId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tickets.length,
      tickets
    });
  } catch (error) {
    console.error("Get Support Requests Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to load support requests."
    });
  }
};
