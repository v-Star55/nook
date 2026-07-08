import mongoose from "mongoose";

const roomSchema = new mongoose.Schema({
    roomId: {
        type: String,
        required: true,
        unique: true
    },
    hostEmailId: {
        type: String,
        required: true
    },
    isEnded: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }

}, { timestamps: true });

// Index only for active rooms
roomSchema.index({ isEnded: 1 }, { sparse: true });
export default mongoose.model("Room", roomSchema);