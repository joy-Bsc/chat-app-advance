import Message from "../models/MessageModel.js";
import User from "../models/UserModel.js";


const sendMessage = async (req, res) => {
try {
  const {receiverId} = req.params;
  const { content } = req.body;
  if (!req.user || !req.user.id) {
    return res.status(401).json({ message: 'Unauthorized: missing user information' });
  }
  const senderId = req.user.id;
  if(!receiverId || !content){
    return res.status(400).json({ message: "Receiver ID and content are required" });
  }
  const receiver = await User.findById(receiverId);
  if (!receiver) {
    return res.status(404).json({ message: "Receiver not found" });
  }
  const newMessage = await Message.create({
    sender: senderId,
    receiver: receiverId,
    content,
  });
  res.status(201).json(newMessage);
} catch (error) {
  console.error("Error sending message:", error);
  res.status(500).json({ message: "Internal server error" });
}
};

const getMessages = async (req, res) => {
 try {
  const {receiverId} = req.params;
   if (!req.user || !req.user.id) {
     return res.status(401).json({ message: 'Unauthorized: missing user information' });
   }
   const senderId = req.user.id;
  if(!receiverId){
    return res.status(400).json({ message: "Receiver ID is required" });
  }
  const messages = await Message.find({
    $or: [
      { sender: senderId, receiver: receiverId },
      { sender: receiverId, receiver: senderId },
    ],
  }).sort({ timestamp: 1 });
  res.status(200).json(messages);
  
 } catch (error) {
  console.error("Error fetching messages:", error);
  res.status(500).json({ message: "Internal server error" });
 }
};

export { sendMessage, getMessages };  