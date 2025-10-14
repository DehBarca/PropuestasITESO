import { UserService } from "../service/users.service.js";
import { User } from "./model.js";
import mongoose from "mongoose";
import { decodeToken } from "../utils/jwt.js";
import Status from "../interfaces/Status.js";

const service = new UserService();

export const savePropuesta = async (req, res) => {
  try {
    const token = req.cookies.jwt;
    const { payload } = decodeToken(token);
    const userId = payload.id;
    const propuestaId = req.params.propuestaId;

    if (!mongoose.Types.ObjectId.isValid(propuestaId)) {
      return res
        .status(Status.BAD_REQUEST)
        .json({ message: "ID de propuesta inválido" });
    }

    const user = await User.findById(userId);
    if (!user)
      return res
        .status(Status.NOT_FOUND)
        .json({ message: "Usuario no encontrado" });

    if (!Array.isArray(user.saved)) {
      user.saved = [];
    }

    const index = user.saved.findIndex((id) => id.toString() === propuestaId);
    let action;
    if (index >= 0) {
      user.saved.splice(index, 1);
      action = "removed";
    } else {
      user.saved.push(propuestaId);
      action = "added";
    }
    await user.save();
    res.json({ success: true, action, saved: user.saved });
  } catch (error) {
    console.error("Error en /save/:propuestaId:", error);
    res
      .status(Status.INTERNAL_ERROR)
      .json({ success: false, message: error.message });
  }
};

export const getSavedPropuestas = async (req, res) => {
  await dbConnect();
  try {
    const token = req.cookies.jwt;
    const { payload } = decodeToken(token);
    const userId = payload.id;

    const user = await User.findById(userId).populate("saved");
    if (!user)
      return res
        .status(Status.NOT_FOUND)
        .json({ message: "Usuario no encontrado" });

    res.json({ success: true, saved: user.saved });
  } catch (error) {
    console.error("Error en /saved:", error);
    res
      .status(Status.INTERNAL_ERROR)
      .json({ success: false, message: error.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await service.getUsers();
    res.status(Status.SUCCESS).json(users);
  } catch (error) {
    res.status(Status.INTERNAL_ERROR).json({ message: error.message });
  }
};

export const getAuthenticatedUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).lean();
    if (!user)
      return res
        .status(Status.NOT_FOUND)
        .json({ success: false, message: "No encontrado" });
    res.json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        user: user.user,
      },
    });
  } catch (error) {
    res
      .status(Status.INTERNAL_ERROR)
      .json({ success: false, message: "Error interno" });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await service.getUserByID(req.params.id);
    if (user) {
      res.status(Status.SUCCESS).json(user);
    } else {
      res.status(Status.NOT_FOUND).json({ message: "User not found" });
    }
  } catch (error) {
    res.status(Status.INTERNAL_ERROR).json({ message: error.message });
  }
};

export const getUserByEmail = async (req, res) => {
  try {
    const user = await service.getUserByEmail(req.params.email);
    if (user) {
      res.status(Status.SUCCESS).json(user);
    } else {
      res.status(Status.NOT_FOUND).json({ message: "User not found" });
    }
  } catch (error) {
    res.status(Status.INTERNAL_ERROR).json({ message: error.message });
  }
};

export const createUser = async (req, res) => {
  try {
    const result = await service.registrar(req.body);
    if (result.success) {
      res.cookie("jwt", result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 1000 * 60 * 60 * 24,
      });
      res.status(Status.CREATED).json({
        success: true,
        message: "Usuario registrado exitosamente",
      });
    } else {
      res.status(Status.BAD_REQUEST).json({
        success: false,
        message: result.message || "Error al registrar usuario",
      });
    }
  } catch (error) {
    res.status(Status.INTERNAL_ERROR).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateUser = async (req, res) => {
  try {
    const updated = await service.updateUser(req.params.id, req.body);
    if (updated) {
      res.status(Status.SUCCESS).json({ message: "User updated successfully" });
    } else {
      res.status(Status.NOT_FOUND).json({ message: "User not found" });
    }
  } catch (error) {
    res.status(Status.BAD_REQUEST).json({ message: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const result = await service.deleteUser(req.params.id);
    if (result) {
      res.status(Status.SUCCESS).json({ message: "User deleted successfully" });
    } else {
      res.status(Status.NOT_FOUND).json({ message: "User not found" });
    }
  } catch (error) {
    res.status(Status.INTERNAL_ERROR).json({ message: error.message });
  }
};
