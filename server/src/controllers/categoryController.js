import Category from "../models/categoryModel.js";


// POST
export const createCategory = async (req, res) => {
  try {
    const { title, desc } = req.body;

    let newCategory = await Category.create({ title, desc });
    await newCategory.save();

    return res.status(201).json({ message: "Category yaratildi", newCategory });
  } catch (err) {
     console.log(err);
     
    return res.status(500).json("Failed server");
  }
};

// GET
export const getAllCategory = async (req, res) => {
  try {
    let allCategory = await Category.find();
    return res.status(200).json({ message: "Categoriyalar", allCategory });
  } catch (err) {
    return res.status(500).json("Failed server");
  }
};

// GET by id
export const getCategory = async (req, res) => {
  try {
    const { id } = req.params;
    let allCategory = await Category.find({ _id: id });
    return res.status(200).json({ message: "Categoriyalar", allCategory });
  } catch (err) {
    return res.status(500).json("Failed server");
  }
};
// PUT
export const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, desc } = req.body;

    let update_category = await Category.findByIdAndUpdate(
      { _id: id },
      { title, desc },
      { new: true },
    );

    if (!update_category) {
      return res.status(404).json({ message: "Bunaqa category topilmadi!" });
    }

    return res
      .status(200)
      .json({ message: "Category yangilandi", update_category });
  } catch (err) {
    return res.status(500).json("Failed server");
  }
};

// DELETE
export const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    let delete_category = await Category.findByIdAndDelete(id);
    if (!delete_category) {
      return res.status(404).json({ message: "Bunaqa category topilmadi!" });
    }

    return res.status(200).json({ message: "Category o'chirildi" });
  } catch (err) {
    return res.status(500).json("Failed server");
  }
};
