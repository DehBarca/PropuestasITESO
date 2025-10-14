import { UserService } from "../service/users.service.js";
import Status from "../interfaces/Status.js";

const service = new UserService();

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await service.login({ email, password });

    if (result.success) {
      res.cookie("jwt", result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 1000 * 60 * 60 * 24, // 24 hours
      });
      res
        .status(Status.SUCCESS)
        .json({ success: true, data: { token: result.token } });
    } else {
      res
        .status(Status.BAD_REQUEST)
        .json({ success: false, message: result.message });
    }
  } catch (error) {
    console.error("Error:", error);
    res
      .status(Status.INTERNAL_ERROR)
      .json({ success: false, message: "Error en el servidor" });
  }
};

export const registro = async (req, res) => {
  try {
    const result = await service.registrar(req.body);

    if (result.success) {
      res.cookie("jwt", result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 1000 * 60 * 60 * 24,
      });
      res
        .status(Status.CREATED)
        .json({ success: true, message: "Registro exitoso" });
    } else {
      res
        .status(Status.BAD_REQUEST)
        .json({ success: false, message: result.message });
    }
  } catch (error) {
    console.error("Error:", error);
    res.status(Status.INTERNAL_ERROR).json({ message: "Error en el servidor" });
  }
};

export const logout = (req, res) => {
  try {
    res.clearCookie("jwt");
    res.status(Status.SUCCESS).json({ message: "Sesión cerrada exitosamente" });
  } catch (error) {
    console.error("Error al cerrar sesión:", error);
    res
      .status(Status.INTERNAL_ERROR)
      .json({ message: "Error al cerrar sesión" });
  }
};
