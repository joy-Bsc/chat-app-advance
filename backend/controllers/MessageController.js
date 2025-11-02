import Message from "../models/MessageModel.js";

const sendMessage = async (req, res) => {
  const { sender, content } = req.body;

  try {
    const newMessage = new Message({ sender, content });
    await newMessage.save();
    res.status(201).json({ message: "Message sent successfully" });
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getMessages = async (req, res) => {
  try {
    const messages = await Message.find().populate("sender", "username");
    res.status(200).json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export { sendMessage, getMessages };