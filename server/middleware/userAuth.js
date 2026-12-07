import jwt from 'jsonwebtoken';

const userAuth = async (req, res, next) => {
    try {

        // Get token from cookies
        const token = req.cookies?.token;

        // Check if token exists
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Not Authorized. Login again'
            });
        }

        // Verify token
        const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);

        // Check decoded token
        if (!tokenDecode?.id) {
            return res.status(401).json({
                success: false,
                message: 'Invalid Token'
            });
        }

        // Save user id in request
        req.userId = tokenDecode.id;

        // Move to next middleware
        next();

    } catch (error) {

        console.log("Auth Middleware Error:", error.message);

        return res.status(401).json({
            success: false,
            message: error.message
        });
    }
};

export default userAuth;