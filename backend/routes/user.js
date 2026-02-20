const express = require('express');
const {User, Account} = require('../db');
const zod = require('zod');
const jwt = require('jsonwebtoken');
const JWT_SECRET = require('../config');
const authMiddleware = require('../middleware');
const router = express.Router();

const signupSchema = zod.object({
    username: zod.string().email(),
    firstName: zod.string(),
    lastName: zod.string(),
    password: zod.string()
})

router.post('/signup',async (req, res)=>{
    console.log("hi from signup!!")
    const body = req.body;
    const obj = signupSchema.safeParse(body);

    if(!obj.success) {
        return res.json({
            message: "invalid input"
        })
    }

    const user = await User.findOne({
        username: body.username
    });

    if(user) {
        return res.json({
            message: "user already exists"
        })
    }

    const dbUser = await User.create(body);
    const userId = dbUser._id;

    await Account.create({
        userId,
        balance: 1 + Math.random() * 10000
    })
    
    const token = jwt.sign({
        userId
    }, JWT_SECRET)

    return res.json({
        message: 'user created successfully',
        token: token
    })
})

const signinSchema = zod.object({
    username: zod.string().email(),
    password: zod.string()
})

router.post('/signin', async (req, res)=>{
    const body = req.body;
    const obj = signinSchema.safeParse(body);
    
    if(!obj.success) {
        return res.json({
            message: "invalid input"
        })
    }

    const user = await User.findOne({
        username: body.username,
        password: body.password
    })

    if(user) {
        const token = jwt.sign({
            userId: user._id 
        }, JWT_SECRET)

        return res.json({
            token: token
        })
    }

    return res.json({
        message: "error"
    })
})

const updateSchema = zod.object({
    password: zod.string().optional(),
    firstName: zod.string().optional(),
    lastName: zod.string().optional()
})

router.post('/', authMiddleware, async (req, res)=>{
    const body = req.body;
    const obj = updateSchema.safeParse(body);
    if(!obj.success) {
        return res.status(402).json({
            message: "incorrect inputs"
        })
    }

    await User.updateOne(req.body, {
        id: req.userId
    })

    res.json({
        message: "updated successfully"
    })
})

router.get("/bulk", async (req, res) => {
    const filter = req.query.filter || "";

    const users = await User.find({
        $or: [{
            firstName: {
                "$regex": filter
            }
        }, {
            lastName: {
                "$regex": filter
            }
        }]
    })

    res.json({
        user: users.map(user => ({
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            _id: user._id
        }))
    })
})

module.exports = router;