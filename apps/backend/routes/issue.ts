import type { Response, Request } from "express";
import express from "express"
import { asyncHandler } from "../lib";
import { prisma } from "db/client";

const router = express.Router();

router.get(
    "/api/v1/issues",
    asyncHandler(async (req, res) => {
        const boardId = Number(req.query.boardId)
        const sectionId = Number(req.query.sectionId)
        if (!boardId && !sectionId) {
            return res.status(400).json({ error: "missing boardId or sectionId query param" })
        }
        const where: Prisma.IssueWhereInput = boardId
            ? { boardId }
            : { sectionId: sectionId! }
        const issues = await prisma.issue.findMany({ where })
        return res.status(200).json({ issues })
    })
)

router.get(
    "/api/v1/issue/:issueId",
    asyncHandler(async (req, res) => {
        const issueId = Number(req.params.issueId)
        if (!issueId) {
            return res.status(400).json({ error: "missing issueId" })
        }
        const issue = await prisma.issue.findUnique({
            where: { id: issueId },
            include: { comments: true, issueMrouterings: true },
        })
        if (!issue) {
            return res.status(404).json({ error: "issue not found" })
        }
        return res.status(200).json({ issue })
    })
)

router.post(
    "/api/v1/issue",
    asyncHandler(async (req, res) => {
        const { title, description, boardId, sectionId } = req.body as {
            title?: string
            description?: string
            boardId?: number
            sectionId?: number
        }
        if (!title || !boardId || !sectionId) {
            return res.status(400).json({ error: "missing title, boardId, or sectionId" })
        }
        const issue = await prisma.issue.create({
            data: { title, description, boardId, sectionId },
        })
        return res.status(201).json({ issue })
    })
)

router.put(
    "/api/v1/issue",
    asyncHandler(async (req, res) => {
        const { issueId, title, description, sectionId } = req.body as {
            issueId?: number
            title?: string
            description?: string
            sectionId?: number
        }
        if (!issueId) {
            return res.status(400).json({ error: "missing issueId" })
        }
        const data: Prisma.IssueUpdateInput = {}
        if (title !== undefined) data.title = title
        if (description !== undefined) data.description = description
        if (sectionId !== undefined) data.section = { connect: { id: sectionId } }
        if (Object.keys(data).length === 0) {
            return res.status(400).json({ error: "no fields to update" })
        }
        const issue = await prisma.issue.update({ where: { id: issueId }, data })
        return res.status(200).json({ issue })
    })
)

router.delete(
    "/api/v1/issue/:issueId",
    asyncHandler(async (req, res) => {
        const issueId = Number(req.params.issueId)
        if (!issueId) {
            return res.status(400).json({ error: "missing issueId" })
        }
        await prisma.issue.delete({ where: { id: issueId } })
        return res.status(200).json({ message: "issue deleted" })
    })
)

router.put(
    "/api/v1/issue/move",
    asyncHandler(async (req, res) => {
        const { issueId, sectionId } = req.body as { issueId?: number; sectionId?: number }
        if (!issueId || !sectionId) {
            return res.status(400).json({ error: "missing issueId or sectionId" })
        }
        const userId = getUserId()

        const [issue] = await prisma.$transaction([
            prisma.issue.update({
                where: { id: issueId },
                data: { section: { connect: { id: sectionId } } },
            }),
            prisma.issueMapping.create({ data: { issueId, userId } }),
        ])
        return res.status(200).json({ issue })
    })
)