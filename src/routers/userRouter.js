import { Router } from "express";
import { registerUser, loginUser, refreshAccessToken, logoutUser } from "../controllers/userController.js";
import  authMiddleware  from "../middlewares/auth.middleware.js";

const userRoutesouter = Router();

userRoutesouter.post("/register", registerUser);
userRoutesouter.post("/login", loginUser);
userRoutesouter.get("/profile", authMiddleware, (req, res) => {
    res.json({
        success: true,
        user: req.user
    });
});
userRoutesouter.post("/refresh-token", refreshAccessToken);
userRoutesouter.post("/logout", logoutUser);

export default userRoutesouter;