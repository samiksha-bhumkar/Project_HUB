import Message from "../models/Message.js";

export const listMessages = async (req, res) => {
  try {
    const { projectId } = req.params;
    const msgs = await Message.find({ projectId })
      .sort({ createdAt: 1 })
      .populate("sender", "name email")
      .populate("receiver", "name email");
    res.json(
      msgs.map((msg) => ({
        _id: msg._id,
        projectId: msg.projectId,
        sender: msg.sender?._id || msg.sender,
        senderName: msg.senderName,
        receiver: msg.receiver?._id || msg.receiver,
        text: msg.text,
        type: msg.type,
        createdAt: msg.createdAt,
        updatedAt: msg.updatedAt,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.id;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    // Check if user is the sender
    const senderId = message.sender?.toString() || message.sender;
    if (senderId !== userId) {
      return res.status(403).json({ message: "You can only delete your own messages" });
    }

    await Message.findByIdAndDelete(messageId);
    res.json({ message: "Message deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
