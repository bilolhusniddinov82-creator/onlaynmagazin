
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

export const Login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email va parolni kiriting!",
      });
    }

    const findUser = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!findUser) {
      return res.status(401).json({
        message: "Bu email oldin ro'yhatdan o'tilmagan",
      });
    }

    if (!findUser.password) {
      throw new Error("User password topilmadi!");
    }

    const match = await bcrypt.compare(
      password,
      findUser.password
    );

    if (!match) {
      return res.status(401).json({
        message: "Parolingiz xato!",
      });
    }

    if (!process.env.SECRET_KEY) {
      throw new Error("SECRET_KEY .env da mavjud emas!");
    }

    const token = jwt.sign(
      {
        name: findUser.name,
        email: findUser.email,
        role: findUser.role,
        age: findUser.age,
      },
      process.env.SECRET_KEY,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Login muvaffaqiyatli!",
      user: {
        _id: findUser._id,
        name: findUser.name,
        email: findUser.email,
        role: findUser.role,
        age: findUser.age,
      },
      token,
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);

    return res.status(500).json({
      message: "Serverda xatolik!",
      error: err.message,
    });
  }
};
