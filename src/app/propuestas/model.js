import { model, Schema, SchemaTypes } from "mongoose";

const PropuestaSchema = new Schema(
  {
    title: {
      type: SchemaTypes.String,
      required: true,
    },
    category: [
      {
        type: SchemaTypes.String,
        required: true,
      },
    ],
    descripcion: {
      type: SchemaTypes.String,
      required: true,
    },
    likes: {
      type: SchemaTypes.Number,
      default: 0,
    },
    dislikes: {
      type: SchemaTypes.Number,
      default: 0,
    },
    img: {
      type: SchemaTypes.String,
      default: "https://via.placeholder.com/150",
    },
    autor: {
      type: SchemaTypes.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default model("Propuesta", PropuestaSchema);
