import Comentario from "./model.js";
import Status from "../interfaces/Status.js";
import { decodeToken } from "../utils/jwt.js";
import PropuestaService from "../service/propuestas.service.js";

const service = new PropuestaService();

export const getComentariosByPropuesta = async (req, res) => {
  try {
    const comentarios = await Comentario.find({ propuesta: req.params.id })
      .populate("autor", "user email")
      .sort({ createdAt: 1 });
    res.json({ success: true, comentarios });
  } catch (error) {
    res
      .status(Status.INTERNAL_ERROR)
      .json({ success: false, message: error.message });
  }
};

export const addComentario = async (req, res) => {
  try {
    const token = req.cookies.jwt;
    const { payload } = decodeToken(token);
    const userId = payload.id;
    const { texto } = req.body;

    if (!texto)
      return res
        .status(Status.BAD_REQUEST)
        .json({ success: false, message: "Texto requerido" });

    const nuevoComentario = await Comentario.create({
      propuesta: req.params.id,
      autor: userId,
      texto,
    });
    await nuevoComentario.populate("autor", "user email");
    res.json({ success: true, comentario: nuevoComentario });
  } catch (error) {
    res
      .status(Status.INTERNAL_ERROR)
      .json({ success: false, message: error.message });
  }
};

export const getComentariosStats = async (req, res) => {
  try {
    const propuestas = await service.getPropuestas(
      null,
      null,
      null,
      null,
      req.params.userId
    );
    const propuestasIds = propuestas.items.map((p) => p._id);

    const totalComentarios = await Comentario.countDocuments({
      propuesta: { $in: propuestasIds },
    });
    res.json({ success: true, totalComentarios });
  } catch (error) {
    res
      .status(Status.INTERNAL_ERROR)
      .json({ success: false, message: error.message });
  }
};

export const deleteComentario = async (req, res) => {
  try {
    const comentarioId = req.params.id;

    const comentario = await Comentario.findById(comentarioId);
    if (!comentario) {
      return res
        .status(Status.NOT_FOUND)
        .json({ message: "Comentario no encontrado" });
    }

    const userId = req.user.id;
    const esAutorComentario = comentario.autor.toString() === userId;
    const esAdmin = req.user.role === "admin";

    if (!esAutorComentario && !esAdmin) {
      return res.status(Status.FORBIDDEN).json({ message: "No autorizado" });
    }

    await comentario.deleteOne();
    res
      .status(Status.SUCCESS)
      .json({ success: true, message: "Comentario eliminado" });
  } catch (error) {
    console.error("Error al eliminar comentario:", error);
    res
      .status(Status.INTERNAL_ERROR)
      .json({ success: false, message: "Error interno del servidor" });
  }
};
