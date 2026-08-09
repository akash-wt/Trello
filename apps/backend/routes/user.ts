
import type { Response, Request } from "express";
import express from "express"
import { asyncHandler } from "../lib";
import { prisma } from "db/client";


const router = express.Router();

router.post(
    "/signup",
    asyncHandler(async (req: Request, res: Response) => {
        const { email, name } = req.body as { email?: string; name?: string }
        if (!email || !name) {
            return res.status(400).json({ error: "missing name or email" })
        }

        try {
            const user = await prisma.user.create({ data: { email, name } })
            return res.status(201).json({ user, token: `stub-token-${user.id}` })
        } catch (e) {
            if (e) {
                return res.status(409).json({ error: "email already in use" })
            }
            throw e
        }
    })
)

router.post(
    "/signin",
    asyncHandler(async (req: Request, res: Response) => {
        const { email } = req.body as { email?: string }
        if (!email) {
            return res.status(400).json({ error: "missing email" })
        }
        const user = await prisma.user.findUnique({ where: { email } })
        if (!user) {
            return res.status(404).json({ error: "user not found" })
        }
        return res.status(200).json({ user, token: `stub-token-${user.id}` })
    })
)

export default router;