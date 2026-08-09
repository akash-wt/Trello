import type { Response, Request } from "express";
import express from "express"
import { asyncHandler } from "../lib";
import { prisma } from "db/client";

const router = express.Router();

router.post(
    "/api/v1/comment",
    asyncHandler(async (req, res) => {
        const { content, issueId } = req.body as { content?: string; issueId?: number }
        if (!content || !issueId) {
            return res.status(400).json({ error: "missing content or issueId" })
        }
        const userId = getUserId()
        const comment = await prisma.issueComments.create({
            data: { content, issueId, userId },
        })
        return res.status(201).json({ comment })
    })
)

router.put(
    "/api/v1/comment",
    asyncHandler(async (req, res) => {
        const { commentId, content } = req.body as { commentId?: string; content?: string }
        if (!commentId || !content) {
            return res.status(400).json({ error: "missing commentId or content" })
        }
        const comment = await prisma.issueComments.update({
            where: { id: commentId },
            data: { content },
        })
        return res.status(200).json({ comment })
    })
)

router.delete(
    "/api/v1/comment",
    asyncHandler(async (req, res) => {
        const { commentId } = req.body as { commentId?: string }
        if (!commentId) {
            return res.status(400).json({ error: "missing commentId" })
        }
        await prisma.issueComments.delete({ where: { id: commentId } })
        return res.status(200).json({ message: "comment deleted" })
    })
)