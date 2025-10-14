import { Schema, model, SchemaTypes } from "mongoose";

const InteractionSchema = new Schema(
  {
    userId: {
      type: SchemaTypes.ObjectId,
      ref: "User",
      required: true,
    },
    propuestaId: {
      type: SchemaTypes.ObjectId,
      ref: "Propuesta",
      required: true,
    },
    type: {
      type: SchemaTypes.String,
      enum: ["like", "dislike"],
      required: true,
    },
  },
  { timestamps: true }
);

// Índice compuesto para asegurar una sola interacción por usuario por propuesta
InteractionSchema.index({ userId: 1, propuestaId: 1 }, { unique: true });

export default model("Interaction", InteractionSchema);
