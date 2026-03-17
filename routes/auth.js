var express = require("express");
var router = express.Router();
let userController = require('../controllers/users')
let { RegisterValidator, validatedResult } = require('../utils/validator')
let {CheckLogin} = require('../utils/authHandler')
//login
router.post('/login',async function (req, res, next) {
    let { username, password } = req.body;
    let result = await userController.QueryLogin(username,password);
    if(!result){
        res.status(404).send("thong tin dang nhap khong dung")
    }else{
        res.send(result)
    }
    
})
router.post('/register', RegisterValidator, validatedResult, async function (req, res, next) {
    try {
        let { username, password, email } = req.body;
        let newUser = await userController.CreateAnUser(
            username, password, email, '69b6231b3de61addb401ea26'
        )
        res.send(newUser)
    } catch (error) {
        if (error.code === 11000) {
            res.status(400).send({ message: "Username hoặc Email đã tồn tại" })
        } else {
            res.status(500).send({ message: error.message })
        }
    }
})
router.get('/me',CheckLogin,function(req,res,next){
    res.send(req.user)
})

//register
router.post('/change-password', CheckLogin, require('../utils/validator').ChangePasswordValidator, validatedResult, async function (req, res, next) {
    try {
        let { oldPassword, newPassword } = req.body;
        let result = await userController.ChangePassword(req.user._id, oldPassword, newPassword);
        if (result.success) {
            res.send({ message: "doi mat khau thanh cong" })
        } else {
            res.status(400).send({ message: result.message })
        }
    } catch (error) {
        res.status(500).send({ message: error.message })
    }
})
//changepassword
//me
//forgotpassword
//permission
module.exports = router;