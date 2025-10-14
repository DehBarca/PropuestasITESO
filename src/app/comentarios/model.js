import { Schema, model, SchemaTypes } from "mongoose";

const ComentarioSchema = new Schema(
  {
    texto: {
      type: SchemaTypes.String,
      required: true,
    },
    autor: {
      type: SchemaTypes.ObjectId,
      ref: "User",
      required: true,
    },
    propuesta: {
      type: SchemaTypes.ObjectId,
      ref: "Propuesta",
      required: true,
    },
  },
  { timestamps: true }
);

export default model("Comentario", ComentarioSchema);
