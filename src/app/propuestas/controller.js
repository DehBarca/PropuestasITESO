import PropuestaService from "../service/propuestas.service.js";
import { decodeToken } from "../utils/jwt.js";
import Status from "../interfaces/Status.js";

const service = new PropuestaService();

export const getPropuestas = async (req, res) => {
  const { page, limit, search, userId, autor } = req.query;
  const result = await service.getPropuestas(
    page,
    limit,
    search,
    userId,
    autor
  );
  res.json(result);
};

export const getPropuestaById = async (req, res) => {
  try {
    const propuesta = await service.getPropuestaByID(req.params.id);
    if (propuesta) {
      res.status(Status.SUCCESS).json(propuesta);
    } else {
      res.status(Status.NOT_FOUND).json({ message: "Propuesta not found" });
    }
  } catch (error) {
    res.status(Status.INTERNAL_ERROR).json({ message: error.message });
  }
};

export const createPropuesta = async (req, res) => {
  try {
    const newPropuesta = await service.addPropuesta(req.body);
    res.status(Status.CREATED).json(newPropuesta);
  } catch (error) {
    res.status(Status.BAD_REQUEST).json({ message: error.message });
  }
};

export const likePropuesta = async (req, res) => {
  try {
    const token = req.cookies.jwt;
    const result = await service.updateLikes(req.params.id, token, true);

    if (result.success) {
      res.status(Status.SUCCESS).json(result);
    } else {
      res.status(Status.BAD_REQUEST).json(result);
    }
  } catch (error) {
    res.status(Status.INTERNAL_ERROR).json({ message: error.message });
  }
};

export const dislikePropuesta = async (req, res) => {
  try {
    const token = req.cookies.jwt;
    const result = await service.updateLikes(req.params.id, token, false);

    if (result.success) {
      res.status(Status.SUCCESS).json(result);
    } else {
      res.status(Status.BAD_REQUEST).json(result);
    }
  } catch (error) {
    res.status(Status.INTERNAL_ERROR).json({ message: error.message });
  }
};

export const updatePropuesta = async (req, res) => {
  try {
    const token = req.cookies.jwt;
    const { payload } = decodeToken(token);
    const userId = payload.id;
    const userRole = payload.role;

    const propuesta = await service.getPropuestaByID(req.params.id);
    if (!propuesta) {
      return res
        .status(Status.NOT_FOUND)
        .json({ message: "Propuesta no encontrada" });
    }

    // Solo admin o autor puede editar
    if (userRole !== "admin" && propuesta.autor.toString() !== userId) {
      return res.status(Status.FORBIDDEN).json({ message: "No autorizado" });
    }

    const updated = await service.updatePropuesta(req.params.id, req.body);
    if (updated) {
      res.status(Status.SUCCESS).json({ message: "Propuesta actualizada" });
    } else {
      res
        .status(Status.BAD_REQUEST)
        .json({ message: "No se pudo actualizar la propuesta" });
    }
  } catch (error) {
    res.status(Status.INTERNAL_ERROR).json({ message: error.message });
  }
};

export const deletePropuesta = async (req, res) => {
  try {
    const token = req.cookies.jwt;
    const { payload } = decodeToken(token);
    const userId = payload.id;
    const userRole = payload.role;

    const propuesta = await service.getPropuestaByID(req.params.id);
    if (!propuesta) {
      return res
        .status(Status.NOT_FOUND)
        .json({ message: "Propuesta no encontrada" });
    }

    // Solo admin o autor puede eliminar
    if (userRole !== "admin" && propuesta.autor.toString() !== userId) {
      return res.status(Status.FORBIDDEN).json({ message: "No autorizado" });
    }

    const deleted = await service.deletePropuesta(req.params.id);
    if (deleted) {
      res.status(Status.SUCCESS).json({ message: "Propuesta eliminada" });
    } else {
      res
        .status(Status.BAD_REQUEST)
        .json({ message: "No se pudo eliminar la propuesta" });
    }
  } catch (error) {
    console.error("Error al eliminar propuesta:", error);
    res.status(Status.INTERNAL_ERROR).json({ message: error.message });
  }
};
