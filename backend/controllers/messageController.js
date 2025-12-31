const Message = require("../models/Message");

exports.sendMessage = async (req, res, next) => {
  try {
    const { receiver, text, image } = req.body;

    if (!receiver) {
      res.status(400);
      return next(new Error("Receiver is required"));
    }

    if (!text && !image) {
      res.status(400);
      return next(new Error("Message text or image is required"));
    }

    const message = await Message.create({
      sender: req.user._id,
      receiver,
      text,
      image,
    });

    const populatedMessage = await Message.findById(message._id)
      .populate("sender", "username email avatar")
      .populate("receiver", "username email avatar");

    res.json(populatedMessage);
  } catch (error) {
    next(error);
  }
};

exports.getMessages = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      res.status(400);
      return next(new Error("User ID is required"));
    }

    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: userId },
        { sender: userId, receiver: req.user._id },
      ],
    })
      .populate("sender", "username email avatar")
      .populate("receiver", "username email avatar")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    next(error);
  }
};
