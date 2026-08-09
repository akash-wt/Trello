import express from "express"
import { prisma } from "db/client"

const app = express();
app.use(express.json())

app.post("/api/v1/signup", async (req, res) => {

    const { email, name } = req.body;
    if (!email || !name) {
        res.json({
            msg: "missing name or email"
        })
        return;
    }
    await prisma.user.create({
        data: {
            email,
            name
        }
    })

    res.json({
        msg: "User created successfully!`"
    })


})

app.listen(3000, () => {
    console.log("server is running on port 3000");

})