
import type { Response, Request } from "express";
import express from "express"
import { asyncHandler } from "../lib";
import { prisma } from "db/client";

const router = express.Router();

router.post(
    "/api/v1/organization",
    asyncHandler(async (req, res) => {
        const { name, description } = req.body as { name?: string; description?: string }
        if (!name) {
            return res.status(400).json({ error: "missing name" })
        }
        const userId = getUserId()

        const org = await prisma.org.create({
            data: {
                name,
                description,
                memberships: {
                    create: { userId, role: "ADMIN" },
                },
            },
        })
        return res.status(201).json({ org })
    })
)

router.get(
    "/api/v1/organizations",
    asyncHandler(async (_req, res) => {
        const userId = getUserId()
        const memberships = await prisma.membership.findMany({
            where: { userId },
            include: { org: true },
        })
        const orgs = memberships.map((m) => m.org)
        return res.status(200).json({ orgs })
    })
)

router.delete(
    "/api/v1/organization",
    asyncHandler(async (req, res) => {
        const { orgId } = req.body as { orgId?: number }
        if (!orgId) {
            return res.status(400).json({ error: "missing orgId" })
        }
        await prisma.org.delete({ where: { id: orgId } })
        return res.status(200).json({ message: "organization deleted" })
    })
)