const express = require("express");
const User = require("./db")
const zod = require("zod");
const jwt = require("jsonwebtoken");
const JWT_SECRET = require("../config");
const router = express.Router();

const signupSchema = zod.object({
    username: zod.string().email(),
    firstName: zod.string(),
    lastName: zod.string(),
    password: zod.string()
})

router.post("/signup", async (req, res) => {
    const body = req.body;
    const success = signupSchema.safeParse(body);

    if(!success) {
        res.json({
            message: "incorrect input"
        })
    }

    const user = User.findOne({
        username: body.username;
    })

    if(user._id) {
        res.json({
            message: "already user exists"
        })
    }

    const dbUser = await User.create(body);
    const token = jwt.sign({
        userId: dbUser._id
    }, JWT_SECRET);

    res.json({
        message: "user created successfully",
        token: token
    })
})

app.listen(5000);