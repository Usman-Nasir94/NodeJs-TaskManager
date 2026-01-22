import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateAccessToken, generateRefreshToken } from "../utils/generateTokens.js";

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken;

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized");
    }

    const decoded = jwt.verify(
        incomingRefreshToken,
        process.env.REFRESH_TOKEN_SECRET
    );

    const user = await User.findById(decoded._id);

    if (!user || user.refreshToken !== incomingRefreshToken) {
        throw new ApiError(401, "Invalid refresh token");
    }

    const newAccessToken = generateAccessToken(user._id);

    res.status(200).json(
        new ApiResponse(200, { accessToken: newAccessToken }, "Token refreshed")
    );
});

const registerUser = asyncHandler(async (req, res) => {
    console.log("Register User Called");
    const { username, email, password } = req.body;

    // Validation
    if (!username || !email || !password) {
        return res
            .status(400)
            .json(new ApiError(400, "All fields are required"));
    }

    const emailExists = await User.findOne({ email });
    if (emailExists) {
        return res
            .status(400)
            .json(new ApiError(400, "Email already registered"));
    }

    const usernameExists = await User.findOne({ username });
    if (usernameExists) {
        return res
            .status(400)
            .json(new ApiError(400, "Username already registered"));
    }

    // Hash password using bcrypt
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({      // creating user
        username,
        email,
        password: hashedPassword
    });

    const createdUser = await User.findById(user._id).select("-password");

    res
        .status(201)
        .json(new ApiResponse(201, createdUser, "User registered successfully"));
});


const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res
            .status(400)
            .json(new ApiError(400, "All feilds are required"));
    }

    const user = await User.findOne({ email });
    if (!user) {
        return res
            .status(400)
            .json(new ApiError(400, "Invalid email"));
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
        return res
            .status(400)
            .json(new ApiError(400, "Incorrect password"));
    }

    // generate tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // saving token in DB
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    // send refresh token as cookie
    res
        .cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "strict"
        })
        .status(200)
        .json(
            new ApiResponse(200, {
                user,
                accessToken
            }, "Login successful")
        );


    const loggedInuser = await User.findById(user._id).select("-password");


    res
        .status(200)
        .json(new ApiResponse(200, { loggedInuser, accessToken }, "User logged in successfully"));

});

const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(req.user._id, {
        refreshToken: null
    });

    res
    .clearCookie("refreshToken")
    .status(200)
    .json(new ApiResponse(200, null, "Logged out"));
});


export {
    registerUser,
    loginUser,
    refreshAccessToken,
    logoutUser
};