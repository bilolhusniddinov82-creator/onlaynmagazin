
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import bcrypt from "bcrypt";

export const Signup = async (req, res) => {
  try {
    const { name, email, password, age, role } = req.body;

    // 1. Tekshirish
    if (!name || !email || !password || !age) {
      return res.status(400).json({
        message: "Barcha maydonlarni to'ldiring",
      });
    }

    // 2. Email tekshirish
    const isCheckEmail = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (isCheckEmail) {
      return res.status(409).json({
        message: "Bu email oldin ro'yxatdan o'tilgan",
      });
    }

    // 3. Password hash
    const hashPassword = await bcrypt.hash(password, 12);

    // 4. Role
    const userRole = role === "admin" ? "admin" : "user";

    // 5. Token
    const token = jwt.sign(
      {
        name,
        email: email.trim().toLowerCase(),
        role: userRole,
        age,
      },
      process.env.SECRET_KEY,
      { expiresIn: "7d" }
    );

    // 6. User yaratish
    const newUser = await User.create({
      name,
      email: email.trim().toLowerCase(),
      password: hashPassword,
      age,
      role: userRole,
    });

    // 7. Response
    return res.status(201).json({
      message: "Ro'yxatdan o'tildi",
      user: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        age: newUser.age,
        role: newUser.role,
      },
      token,
    });
  } catch (err) {
    console.log("Signup error:", err);

    return res.status(500).json({
      message: "Serverda xatolik",
    });
  }
};
