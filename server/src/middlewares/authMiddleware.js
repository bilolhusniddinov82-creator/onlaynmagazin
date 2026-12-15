import jwt from "jsonwebtoken";

export const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provider" });
    }

    let token = authHeader.split(" ")[1];

    const claims = await jwt.verify(token, process.env.SECRET_KEY);

    req.user = claims;

    next();
  } catch (err) {
    res.status(500).json("Failed server");
  }
};

export const isAdmin = (req, res, next) => {
  try {
    if (req.user && req.user.role == "admin") {
      return next();
    } else {
      return res.status(401).json("Sizga ruhsat yo'q!");
    }
  } catch (err) {
    res.status(500).json("Failed server");
  }
};
