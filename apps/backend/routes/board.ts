import type { Response, Request } from "express";
import express from "express"
import { asyncHandler } from "../lib";
import { prisma } from "db/client";

const router = express.Router();

router.get(
    "/api/v1/boards",
    asyncHandler(async (req, res) => {
        const orgId = Number(req.query.orgId)
        if (!orgId) {
            return res.status(400).json({ error: "missing orgId query param" })
        }
        const boards = await prisma.board.findMany({ where: { orgId } })
        return res.status(200).json({ boards })
    })
)

router.post(
    "/api/v1/board",
    asyncHandler(async (req, res) => {
        const { title, orgId } = req.body as { title?: string; orgId?: number }
        if (!title || !orgId) {
            return res.status(400).json({ error: "missing title or orgId" })
        }
        const board = await prisma.board.create({ data: { title, orgId } })
        return res.status(201).json({ board })
    })
)

router.put(
    "/api/v1/board",
    asyncHandler(async (req, res) => {
        const { boardId, title } = req.body as { boardId?: number; title?: string }
        if (!boardId) {
            return res.status(400).json({ error: "missing boardId" })
        }
        if (!title) {
            return res.status(400).json({ error: "missing title" })
        }
        const board = await prisma.board.update({
            where: { id: boardId },
            data: { title },
        })
        return res.status(200).json({ board })
    })
)

router.delete(
    "/api/v1/board",
    asyncHandler(async (req, res) => {
        const { boardId } = req.body as { boardId?: number }
        if (!boardId) {
            return res.status(400).json({ error: "missing boardId" })
        }
        await prisma.board.delete({ where: { id: boardId } })
        return res.status(200).json({ message: "board deleted" })
    })
)