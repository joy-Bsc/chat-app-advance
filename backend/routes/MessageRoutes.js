import { Router } from "express";
import { sendMessage ,getMessages } from "../controllers/MessageController.js";
import authVerify from "../middleware/AuthVerifyMiddleware.js";

const router = Router();

router.post("/:receiverId", authVerify, sendMessage);
router.get("/:receiverId", authVerify, getMessages);

export default router;

