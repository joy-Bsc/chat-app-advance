import { Router } from "express";
import { sendMessage ,getMessages } from "../controllers/MessageController.js";

const router = Router();

router.post("/", sendMessage);
router.get("/", getMessages);

export default router;

