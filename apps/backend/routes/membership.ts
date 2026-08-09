import type { Response, Request } from "express";
import express from "express"
import { asyncHandler } from "../lib";
import { prisma } from "db/client";

const router = express.Router();


router.delete(
  "/api/v1/membership",
  asyncHandler(async (req, res) => {
    const { userId, orgId } = req.body as { userId?: number; orgId?: number }
    if (!userId || !orgId) {
      return res.status(400).json({ error: "missing userId or orgId" })
    }
    await prisma.membership.delete({ where: { userId } })
    return res.status(200).json({ message: "membership deleted" })
  })
)