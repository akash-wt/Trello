import type { Response, Request } from "express";
import express from "express"
import { asyncHandler } from "../lib";
import { prisma } from "db/client";

const router = express.Router();

router.post(
    "/api/v1/invite",
    asyncHandler(async (req, res) => {
        const { email, orgId } = req.body as { email?: string; orgId?: number }
        if (!email || !orgId) {
            return res.status(400).json({ error: "missing email or orgId" })
        }
        try {
            const invitation = await prisma.invitation.create({
                data: { email, orgId, status: "PENDING" },
            })
            return res.status(201).json({ invitation })
        } catch (e) {
            if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
                return res.status(409).json({ error: "invitation already exists for this email and org" })
            }
            throw e
        }
    })
)

router.post(
    "/api/v1/accept",
    asyncHandler(async (req, res) => {
        const { orgId } = req.body as { orgId?: number }
        if (!orgId) {
            return res.status(400).json({ error: "missing orgId" })
        }
        const userId = getUserId()
        const user = await prisma.user.findUnique({ where: { id: userId } })
        if (!user) {
            return res.status(404).json({ error: "user not found" })
        }

        const invitation = await prisma.invitation.findUnique({
            where: { email_orgId: { email: user.email, orgId } },
        })
        if (!invitation || invitation.status !== "PENDING") {
            return res.status(404).json({ error: "no pending invitation found" })
        }

        await prisma.$transaction([
            prisma.invitation.update({
                where: { id: invitation.id },
                data: { status: "ACCEPTED" },
            }),
            prisma.membership.create({
                data: { userId, orgId, role: "MEMBER" },
            }),
        ])

        return res.status(200).json({ message: "invitation accepted" })
    })
)