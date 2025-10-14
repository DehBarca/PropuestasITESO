import { request, response } from "express";
import Status from "../interfaces/Status.js";

export const isAdmin = (req = request, res = response, next) => {
  try {
    const { tipo } = req.headers;

    if (tipo !== "admin") {
      res
        .status(Status.UNAUTHORIZED)
        .send({
          status: Status.UNAUTHORIZED,
          error: "No tienes los permisos suficientes",
        });
      return;
    }

    next();
  } catch (error) {
    console.error("Error al validar tipo de usuario. Error: ", error);
    res
      .status(Status.INTERNAL_ERROR)
      .send({ status: Status.INTERNAL_ERROR, error: error });
  }
};
