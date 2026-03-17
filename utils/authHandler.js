let userController = require('../controllers/users')
let jwt = require('jsonwebtoken')
let fs = require('fs')
let crypto = require('crypto')

function ensureKeys() {
    if (!fs.existsSync('private.pem') || !fs.existsSync('public.pem')) {
        const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
            modulusLength: 2048,
            publicKeyEncoding: { type: 'spki', format: 'pem' },
            privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
        });
        fs.writeFileSync('private.pem', privateKey);
        fs.writeFileSync('public.pem', publicKey);
        console.log('RSA keys generated on the fly.');
    }
}

module.exports = {
    CheckLogin: async function (req, res, next) {
        ensureKeys();
        try {
            let token = req.headers.authorization;
            if (!token || !token.startsWith("Bearer")) {
                console.log("Debug: No token or invalid format");
                res.status(403).send({ message: "ban chua dang nhap" })
                return;
            }
            token = token.split(' ')[1]
            let publicKey = fs.readFileSync('public.pem');
            let result = jwt.verify(token, publicKey, { algorithms: ['RS256'] });
            
            if (result.exp * 1000 < Date.now()) {
                console.log("Debug: Token expired");
                res.status(403).send({ message: "ban chua dang nhap" })
                return;
            }
            let getUser = await userController.GetUserById(result.id);
            if (!getUser || getUser.length === 0) {
                console.log("Debug: User not found in DB for ID:", result.id);
                res.status(403).send({ message: "ban chua dang nhap" })
            } else {
                req.user = getUser[0];
                next();
            }
        } catch (error) {
            console.log("Debug: JWT Verify Error:", error.message);
            res.status(403).send({ message: "ban chua dang nhap" })
        }

    }
}