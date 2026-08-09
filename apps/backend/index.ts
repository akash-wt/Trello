import express, { type Request, type Response, type NextFunction, type RequestHandler } from "express"
import { prisma, Prisma } from "db/client"

const app = express();
app.use(express.json())

function getUserId(): number {
  return 1
}

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return res.status(409).json({ error: "unique constraint violated" })
    }
    if (err.code === "P2025") {
      return res.status(404).json({ error: "record not found" })
    }
  }
  console.error(err)
  return res.status(500).json({ error: "internal server error" })
})

app.listen(3000, () => {
  console.log("server is running on port 3000");
})
