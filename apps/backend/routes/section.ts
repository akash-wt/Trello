
import type { Response, Request } from "express";
import express from "express"
import { asyncHandler } from "../lib";
import { prisma } from "db/client";

const router = express.Router();

router.delete(
    "/section",
    asyncHandler(async (req: Request, res: Response) => {
        const { sectionId } = req.body as { sectionId?: number }
        if (!sectionId) {
            return res.status(400).json({ error: "missing sectionId" })
        }
        await prisma.section.delete({ where: { id: sectionId } })
        return res.status(200).json({ message: "section deleted" })
    })
)


router.post(
    "/api/v1/section",
    asyncHandler(async (req, res) => {
        const { title, boardId } = req.body as { title?: string; boardId?: number }
        if (!title || !boardId) {
            return res.status(400).json({ error: "missing title or boardId" })
        }
        const section = await prisma.section.create({ data: { title, boardId } })
        return res.status(201).json({ section })
    })
)

router.put(
    "/api/v1/section",
    asyncHandler(async (req, res) => {
        const { sectionId, title } = req.body as { sectionId?: number; title?: string }
        if (!sectionId || !title) {
            return res.status(400).json({ error: "missing sectionId or title" })
        }
        const section = await prisma.section.update({
            where: { id: sectionId },
            data: { title },
        })
        return res.status(200).json({ section })
    })
)

router.delete(
    "/api/v1/section",
    asyncHandler(async (req, res) => {
        const { sectionId } = req.body as { sectionId?: number }
        if (!sectionId) {
            return res.status(400).json({ error: "missing sectionId" })
        }
        await prisma.section.delete({ where: { id: sectionId } })
        return res.status(200).json({ message: "section deleted" })
    })
)
