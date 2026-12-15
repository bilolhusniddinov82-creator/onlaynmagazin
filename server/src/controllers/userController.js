import User from "../models/userModel.js";

// GET ALL USERS
export const getAllUsers = async (req, res) => {
  try {
    const allUsers = await User.find().select("-password");

    return res.status(200).json({
      message: "Foydalanuvchilar",
      allUsers,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Server xatosi",
    });
  }
};

// GET USER BY ID
export const getUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "Foydalanuvchi topilmadi",
      });
    }

    return res.status(200).json({ user });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Server xatosi",
    });
  }
};

// UPDATE USER
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, age } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { name, email, age },
      { new: true, runValidators: true },
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        message: "Foydalanuvchi topilmadi",
      });
    }

    return res.status(200).json({
      message: "Foydalanuvchi yangilandi",
      updatedUser,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Server xatosi",
    });
  }
};
// DELETE USER
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({
        message: "Foydalanuvchi topilmadi",
      });
    }

    return res.status(200).json({
      message: "Foydalanuvchi o'chirildi",
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      message: "Server xatosi",
    });
  }
};